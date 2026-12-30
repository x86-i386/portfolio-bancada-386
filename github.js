(() => {
  const list = document.getElementById('github-repos');
  const toggle = document.getElementById('github-expand');
  if (!list || !toggle) return;
  const snapshot = [
  [
    "Senai-TCC",
    "JavaScript",
    "Plataforma de logística urbana desenvolvida para o TCC do SENAI, com Node.js, PostgreSQL e mapas interativos."
  ],
  [
    "presaep",
    "JavaScript",
    null
  ],
  [
    "Biblioteca_Senai",
    "JavaScript",
    "Atividade avaliativa SENAI."
  ],
  [
    "read.me",
    "HTML",
    null
  ],
  [
    "terceiroanosenai",
    "JavaScript",
    "Atividade Versionamento de Documentos"
  ],
  [
    "Rede-Protege",
    "JavaScript",
    null
  ],
  [
    "Overflow",
    "C",
    null
  ],
  [
    "flora_app",
    "Dart",
    null
  ],
  [
    "Login-Mercy",
    "HTML",
    "Trabalho Senai"
  ],
  [
    "Spotlight",
    null,
    null
  ],
  [
    "TechPrime.io",
    "HTML",
    null
  ],
  [
    ".dotfiles",
    "C",
    null
  ],
  [
    "16-bytes.github.io",
    "CSS",
    null
  ],
  [
    "Alice-Makeup",
    null,
    "Aqui Jaz o chite gpiti"
  ],
  [
    "Vini.AI",
    null,
    "Hack&Ética-2025"
  ],
  [
    "Adedonha",
    "Python",
    null
  ],
  [
    "VoiceShell",
    "Python",
    null
  ],
  [
    "Maracannes",
    "HTML",
    null
  ],
  [
    "School-Work",
    "Python",
    null
  ],
  [
    "16-Bytes",
    null,
    null
  ]
];
  const initialLinks = [...list.querySelectorAll('a')];
  const featured = new Set(initialLinks.map(link => link.textContent.trim()));
  let expanded = false;
  let extraCount = 0;

  function reflect() {
    toggle.hidden = !extraCount;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Recolher repositórios' : `Ver todos os ${featured.size + extraCount} repositórios`;
    for (const repo of list.querySelectorAll('.repo-extra')) repo.hidden = !expanded;
  }
  function showMore(repositories) {
    const fragment = document.createDocumentFragment();
    const known = new Set(featured);
    for (const [name, language, description] of repositories) {
      if (typeof name !== 'string' || !/^[\w.-]{1,100}$/.test(name) || known.has(name)) continue;
      known.add(name);
      const item = document.createElement('li');
      item.className = 'repo-extra';
      item.hidden = !expanded;
      const link = document.createElement('a');
      link.href = 'https://github.com/x86-i386/' + encodeURIComponent(name);
      link.textContent = name;
      item.append(link);
      if (language) {
        const badge = document.createElement('span');
        badge.textContent = language;
        item.append(badge);
      }
      if (description) {
        const summary = document.createElement('p');
        summary.textContent = description;
        item.append(summary);
      }
      fragment.append(item);
    }
    extraCount = fragment.childElementCount;
    for (const extra of list.querySelectorAll('.repo-extra')) extra.remove();
    list.append(fragment);
    reflect();
  }
  showMore(snapshot);
  toggle.addEventListener('click', () => {
    expanded = !expanded;
    reflect();
  });
  fetch('https://api.github.com/users/x86-i386/repos?per_page=100&sort=pushed')
    .then(response => {
      if (!response.ok) throw Error('GitHub indisponível');
      return response.json();
    })
    .then(repositories => {
      if (!Array.isArray(repositories) || !repositories.length || expanded) return;
      showMore(repositories.map(repo => [repo.name, repo.language, repo.description]));
    })
    .catch(() => {});
})();
