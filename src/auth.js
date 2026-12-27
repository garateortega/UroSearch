import { supabase } from './supabase';

/**
 * Registra un nuevo usuario en Supabase Auth.
 * El trigger automático crea su fila en la tabla `perfiles`
 * con los metadatos enviados (nombre, especialidad, documento_nombre).
 *
 * @returns { ok: true, user } | { ok: false, error: string }
 */
export async function register({ nombre, correo, password, especialidad, documentoNombre }) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: correo,
      password: password,
      options: {
        data: {
          nombre: nombre,
          especialidad: especialidad,
          documento_nombre: documentoNombre || null,
        },
        // El link de confirmación vuelve a la app (si el dominio está en
        // Auth → URL Configuration → Redirect URLs; si no, usa el Site URL).
        emailRedirectTo: urlRetorno(),
      },
    });

    if (error) {
      // Errores comunes: usuario ya existe, contraseña débil, email inválido
      if (error.message.includes('already registered') || error.message.includes('already exists')) {
        return { ok: false, error: 'Ya existe una cuenta con ese correo' };
      }
      if (error.message.includes('Password')) {
        return { ok: false, error: 'La contraseña no cumple con los requisitos (mínimo 6 caracteres)' };
      }
      if (error.message.includes('Email')) {
        return { ok: false, error: 'Correo electrónico inválido' };
      }
      return { ok: false, error: error.message };
    }

    // Con "Confirm email" activo, si el correo YA estaba registrado Supabase no
    // devuelve error (para no revelar qué correos existen): devuelve un usuario
    // sin identidades y no manda ningún correo. Antes la app mostraba
    // "solicitud enviada" y la persona se quedaba esperando un link que nunca llegaba.
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        ok: false,
        codigo: 'ya_registrado',
        error: 'Ya hay una solicitud con ese correo. No necesitas registrarte de nuevo: inicia sesión con tu contraseña. Si el administrador aún no la aprueba, te lo indicaremos al entrar.',
      };
    }

    return { ok: true, user: data.user, requiereConfirmacion: !data.session };
  } catch (err) {
    return { ok: false, error: 'Error de conexión. Intenta de nuevo.' };
  }
}

function urlRetorno() {
  try { return window.location.origin + '/'; } catch { return undefined; }
}

/**
 * Reenvía el correo de confirmación de cuenta.
 * Supabase limita a una solicitud por minuto por correo.
 */
export async function reenviarConfirmacion(correo) {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: String(correo || '').trim(),
      options: { emailRedirectTo: urlRetorno() },
    });
    if (error) {
      if (/seconds|rate|security purposes/i.test(error.message)) {
        return { ok: false, error: 'Espera un minuto antes de pedir otro link.' };
      }
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Error de conexión. Intenta de nuevo.' };
  }
}

/**
 * Normaliza un RUT chileno: quita puntos, guion y espacios; deja los dígitos
 * y el dígito verificador (K en mayúscula). Ej: "12.345.678-9" → "123456789".
 */
export function normalizarRut(rut) {
  return String(rut || '').replace(/[.\-\s]/g, '').toUpperCase();
}

/**
 * Inicia sesión con correo O RUT (más contraseña).
 * - Si el identificador contiene "@", se trata como correo y entra directo.
 * - Si no, se asume RUT: se resuelve el correo de inicio de sesión asociado
 *   mediante la función RPC `entrar_con_rut`, que solo lo entrega si la
 *   contraseña es correcta (supabase/entrar-con-rut.sql), y luego se inicia
 *   sesión con ese correo.
 *
 * Acepta `identificador` (correo o RUT) y, por compatibilidad, también `correo`.
 * @returns { ok: true, user } | { ok: false, error: string }
 */
export async function login({ identificador, correo, password }) {
  try {
    let email = (identificador ?? correo ?? '').trim();
    if (!email) return { ok: false, error: 'Ingresa tu correo o RUT' };

    // Si NO parece un correo, se asume RUT y se busca el correo asociado.
    if (!email.includes('@')) {
      const rut = normalizarRut(email);
      const { data: r, error: rpcError } = await supabase.rpc('entrar_con_rut', { p_rut: rut, p_clave: password });
      let correoRut = r?.correo;
      if (rpcError?.code === 'PGRST202') {
        // Falta correr entrar-con-rut.sql: por ahora, la función anterior.
        const anterior = await supabase.rpc('email_por_rut', { p_rut: rut });
        if (anterior.error) return { ok: false, error: 'No se pudo verificar el RUT. Intenta con tu correo.' };
        correoRut = anterior.data;
      } else if (rpcError) {
        return { ok: false, error: 'No se pudo verificar el RUT. Intenta con tu correo.' };
      }
      if (r?.motivo === 'espera') {
        return { ok: false, error: 'Demasiados intentos con ese RUT. Espera 15 minutos o entra con tu correo.' };
      }
      if (!correoRut) {
        return { ok: false, error: 'RUT o contraseña incorrectos. Si no has guardado tu RUT en “Mi perfil”, entra con tu correo.' };
      }
      email = correoRut;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        return { ok: false, error: 'Correo/RUT o contraseña incorrectos' };
      }
      if (error.message.includes('Email not confirmed')) {
        return {
          ok: false,
          codigo: 'correo_sin_confirmar',
          email,
          error: 'Tu correo aún no está confirmado. Si el link del correo venció, no importa: cuando el administrador apruebe tu cuenta quedará confirmada sola y podrás entrar con tu contraseña. También puedes pedir un link nuevo.',
        };
      }
      return { ok: false, error: error.message };
    }

    return { ok: true, user: data.user };
  } catch (err) {
    return { ok: false, error: 'Error de conexión. Intenta de nuevo.' };
  }
}

/**
 * Cierra la sesión actual.
 */
export async function logout() {
  try {
    await supabase.auth.signOut();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/**
 * Obtiene el perfil completo del usuario desde la tabla `perfiles`.
 * Esto incluye nombre, rol, estado, especialidad, etc.
 *
 * @param userId UUID del usuario (auth.uid())
 * @returns { ok: true, perfil } | { ok: false, error: string }
 */
export async function getPerfil(userId) {
  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      // PGRST116 = .single() sin filas: el usuario existe en Auth pero no
      // tiene perfil (p. ej. fue eliminado desde Administración).
      return { ok: false, error: error.message, noExiste: error.code === 'PGRST116' };
    }

    return { ok: true, perfil: data };
  } catch (err) {
    return { ok: false, error: 'Error al cargar el perfil' };
  }
}

/**
 * Obtiene la sesión actual (si el usuario ya estaba logeado).
 * Útil al cargar la app por primera vez.
 *
 * @returns { ok: true, session } | { ok: false, error: string }
 */
export async function getSession() {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return { ok: false, error: error.message };
    return { ok: true, session: data.session };
  } catch (err) {
    return { ok: false, error: 'Error al obtener la sesión' };
  }
}

/**
 * Suscribe a cambios de autenticación (login/logout).
 * Devuelve una función para cancelar la suscripción.
 *
 * @param callback Función que recibe (event, session)
 * @returns Función para desuscribir
 */
export function onAuthChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return () => data.subscription.unsubscribe();
}
/**
 * Lista todos los perfiles de usuarios.
 * Solo deberían poder ejecutarlo los admins (las políticas RLS lo permiten).
 *
 * @returns { ok: true, perfiles } | { ok: false, error: string }
 */
export async function listarPerfiles() {
  try {
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .order('fecha_registro', { ascending: false });

    if (error) return { ok: false, error: error.message };
    return { ok: true, perfiles: data || [] };
  } catch (err) {
    return { ok: false, error: 'Error al cargar usuarios' };
  }
}

/**
 * Cambia el estado de un usuario (pendiente, aprobado, rechazado).
 *
 * @param userId UUID del usuario
 * @param nuevoEstado "pendiente" | "aprobado" | "rechazado"
 */
export async function cambiarEstadoUsuario(userId, nuevoEstado) {
  try {
    const { error } = await supabase
      .from('perfiles')
      .update({ estado: nuevoEstado })
      .eq('id', userId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Error al cambiar estado' };
  }
}

/**
 * Elimina un usuario completamente (de perfiles y auth.users).
 * NOTA: Esto requiere permisos elevados (service_role key) que NO están
 * disponibles desde el frontend por seguridad.
 * Por ahora solo borra de la tabla perfiles. El usuario seguirá existiendo
 * en auth.users pero no podrá acceder a UroSearch.
 *
 * @param userId UUID del usuario
 */
export async function eliminarUsuario(userId) {
  try {
    const { error } = await supabase
      .from('perfiles')
      .delete()
      .eq('id', userId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: 'Error al eliminar usuario' };
  }
}