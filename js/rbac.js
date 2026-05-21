/* ============================================
   RBAC / Controle de Acesso — FactoryTrack
   - sessionStorage: ft_sessao
   - cargos: chefe_geral, gerente, operador
   ============================================ */

function goBackOrLogin() {
  // Volta para a página anterior quando possível; senão, vai para login.
  try {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
  } catch (e) {}
  window.location.href = '../pages/login.html';
}

function requireAuth() {
  const sess = getSessao && getSessao();
  if (!sess) {
    goBackOrLogin();
    return false;
  }
  return true;
}

function requireRole(rolesAllowed) {
  const sess = getSessao && getSessao();
  if (!sess) {
    goBackOrLogin();
    return false;
  }
  const cargo = sess.cargo;
  if (!rolesAllowed.includes(cargo)) {
    alert('Acesso negado: permissões insuficientes.');
    goBackOrLogin();
    return false;
  }
  return true;
}

function requireSupervisor() {
  // Supervisor/chef/gerente
  return requireRole(['chefe_geral', 'gerente']);
}

function isOperator() {
  const sess = getSessao && getSessao();
  return !!sess && sess.cargo === 'operador';
}

