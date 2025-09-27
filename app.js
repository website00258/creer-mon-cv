(() => {
  const DEFAULT_FONT = "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
  const DEFAULT_STATE = {
    template: 't-neo',
    palette: 'default',
    fontFamily: '',
    theme: 'dark',
    identity: {
      photo: '',
      name: '',
      title: '',
      summary: ''
    },
    contacts: {
      email: '',
      phone: '',
      website: '',
      linkedin: '',
      github: '',
      address: ''
    },
    skills: [],
    experiences: [],
    education: [],
    projects: [],
    certificates: [],
    languages: [],
    interests: ''
  };

  const SECTION_CONFIG = {
    experiences: {
      title: 'Expérience',
      fields: [
        { label: 'Poste', name: 'role', type: 'text', placeholder: 'Ingénieur structure' },
        { label: 'Entreprise', name: 'company', type: 'text', placeholder: 'Entreprise' },
        { label: 'Période', name: 'period', type: 'text', placeholder: '2019 – 2024' },
        { label: 'Lieu', name: 'location', type: 'text', placeholder: 'Niamey, Niger' },
        { label: 'Missions (1 ligne = 1 bullet)', name: 'missions', type: 'textarea', rows: 4 }
      ]
    },
    education: {
      title: 'Formation',
      fields: [
        { label: 'Diplôme', name: 'degree', type: 'text', placeholder: 'Master Génie Civil' },
        { label: 'Établissement', name: 'school', type: 'text', placeholder: 'Université' },
        { label: 'Période', name: 'period', type: 'text', placeholder: '2014 – 2019' },
        { label: 'Lieu', name: 'location', type: 'text', placeholder: 'Ville, Pays' },
        { label: 'Détails', name: 'details', type: 'textarea', rows: 3 }
      ]
    },
    projects: {
      title: 'Projet',
      fields: [
        { label: 'Nom', name: 'name', type: 'text', placeholder: 'Application mobile chantier' },
        { label: 'Lien', name: 'link', type: 'url', placeholder: 'https://...' },
        { label: 'Description', name: 'description', type: 'textarea', rows: 3 }
      ]
    },
    certificates: {
      title: 'Certificat',
      fields: [
        { label: 'Intitulé', name: 'title', type: 'text', placeholder: 'PMI ACP' },
        { label: 'Organisme', name: 'issuer', type: 'text', placeholder: 'PMI' },
        { label: 'Année', name: 'year', type: 'text', placeholder: '2022' }
      ]
    },
    languages: {
      title: 'Langue',
      fields: [
        { label: 'Langue', name: 'name', type: 'text', placeholder: 'Français' },
        { label: 'Niveau', name: 'level', type: 'text', placeholder: 'Bilingue, Professionnel...' }
      ]
    }
  };

  const paletteClassPrefix = 'palette-';
  const templatePrefix = 't-';

  const state = structuredClone(DEFAULT_STATE);
  const elements = {};
  let previewScale = 1;

  function uid() {
    return crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function init() {
    cacheElements();
    bindStaticEvents();
    renderAll();
  }

  function cacheElements() {
    elements.themeToggle = document.getElementById('themeToggle');
    elements.selectTemplate = document.getElementById('selectTemplate');
    elements.selectPalette = document.getElementById('selectPalette');
    elements.inputFontFamily = document.getElementById('inputFontFamily');
    elements.inputPhoto = document.getElementById('inputPhoto');
    elements.inputName = document.getElementById('inputName');
    elements.inputTitle = document.getElementById('inputTitle');
    elements.textareaSummary = document.getElementById('textareaSummary');
    elements.inputEmail = document.getElementById('inputEmail');
    elements.inputPhone = document.getElementById('inputPhone');
    elements.inputWebsite = document.getElementById('inputWebsite');
    elements.inputLinkedin = document.getElementById('inputLinkedin');
    elements.inputGithub = document.getElementById('inputGithub');
    elements.inputAddress = document.getElementById('inputAddress');
    elements.skillLabel = document.getElementById('skillLabel');
    elements.skillLevel = document.getElementById('skillLevel');
    elements.btnAddSkill = document.getElementById('btnAddSkill');
    elements.skillsList = document.getElementById('skillsList');
    elements.sectionContainers = {
      experiences: document.getElementById('experienceList'),
      education: document.getElementById('educationList'),
      projects: document.getElementById('projectsList'),
      certificates: document.getElementById('certificatesList'),
      languages: document.getElementById('languagesList')
    };
    elements.interests = document.getElementById('textareaInterests');
    elements.cvPreview = document.getElementById('cvPreview');
    elements.previewStage = document.getElementById('previewStage');
    elements.btnSaveJson = document.getElementById('btnSaveJson');
    elements.btnPrint = document.getElementById('btnPrint');
    elements.btnReset = document.getElementById('btnReset');
    elements.btnSample = document.getElementById('btnSample');
    elements.inputLoadJson = document.getElementById('inputLoadJson');
    elements.btnZoomIn = document.getElementById('btnZoomIn');
    elements.btnZoomOut = document.getElementById('btnZoomOut');
    elements.tabEdit = document.getElementById('tabEdit');
    elements.tabPreview = document.getElementById('tabPreview');
    elements.toastStack = document.getElementById('toastStack');
  }

  function bindStaticEvents() {
    elements.themeToggle.addEventListener('change', () => {
      state.theme = elements.themeToggle.checked ? 'light' : 'dark';
      applyTheme();
    });

    elements.selectTemplate.addEventListener('change', event => {
      state.template = event.target.value;
      renderPreview();
    });

    elements.selectPalette.addEventListener('change', event => {
      state.palette = event.target.value;
      renderPreview();
    });

    elements.inputFontFamily.addEventListener('input', event => {
      state.fontFamily = event.target.value;
      applyFont();
    });

    elements.inputPhoto.addEventListener('change', handlePhotoUpload);
    elements.inputName.addEventListener('input', event => {
      state.identity.name = event.target.value;
      renderPreview();
    });
    elements.inputTitle.addEventListener('input', event => {
      state.identity.title = event.target.value;
      renderPreview();
    });
    elements.textareaSummary.addEventListener('input', event => {
      state.identity.summary = event.target.value;
      renderPreview();
    });

    const contactInputs = [
      { el: elements.inputEmail, key: 'email' },
      { el: elements.inputPhone, key: 'phone' },
      { el: elements.inputWebsite, key: 'website' },
      { el: elements.inputLinkedin, key: 'linkedin' },
      { el: elements.inputGithub, key: 'github' },
      { el: elements.inputAddress, key: 'address' }
    ];
    contactInputs.forEach(({ el, key }) => {
      el.addEventListener('input', event => {
        state.contacts[key] = event.target.value;
        renderPreview();
      });
    });

    elements.btnAddSkill.addEventListener('click', addSkillFromInputs);
    elements.skillsList.addEventListener('click', handleSkillActions);

    Object.entries(elements.sectionContainers).forEach(([section, container]) => {
      container.dataset.section = section;
      container.addEventListener('input', handleDynamicInput);
      container.addEventListener('change', handleDynamicInput);
      container.addEventListener('click', handleDynamicButtons);
    });

    document.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const section = btn.dataset.add;
        addSectionItem(section);
      });
    });

    elements.interests.addEventListener('input', event => {
      state.interests = event.target.value;
      renderPreview();
    });

    elements.btnSaveJson.addEventListener('click', exportJson);
    elements.btnPrint.addEventListener('click', () => window.print());
    elements.btnReset.addEventListener('click', resetState);
    elements.btnSample.addEventListener('click', loadSampleData);
    elements.inputLoadJson.addEventListener('change', importJson);

    elements.btnZoomIn.addEventListener('click', () => adjustZoom(0.1));
    elements.btnZoomOut.addEventListener('click', () => adjustZoom(-0.1));

    elements.tabEdit.addEventListener('click', () => setMobileTab('editor'));
    elements.tabPreview.addEventListener('click', () => setMobileTab('preview'));

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && document.body.classList.contains('show-preview')) {
        setMobileTab('editor');
      }
    });
  }

  function renderAll() {
    applyTheme();
    applyFont();
    renderSkills();
    renderDynamicSections();
    renderPreview();
    syncFormInputs();
    setMobileTab('editor');
  }

  function syncFormInputs() {
    elements.selectTemplate.value = state.template;
    elements.selectPalette.value = state.palette;
    elements.inputFontFamily.value = state.fontFamily;
    elements.themeToggle.checked = state.theme === 'light';
    elements.inputName.value = state.identity.name;
    elements.inputTitle.value = state.identity.title;
    elements.textareaSummary.value = state.identity.summary;
    elements.inputEmail.value = state.contacts.email;
    elements.inputPhone.value = state.contacts.phone;
    elements.inputWebsite.value = state.contacts.website;
    elements.inputLinkedin.value = state.contacts.linkedin;
    elements.inputGithub.value = state.contacts.github;
    elements.inputAddress.value = state.contacts.address;
    elements.interests.value = state.interests;
  }

  function applyTheme() {
    document.body.classList.toggle('theme-light', state.theme === 'light');
    document.body.classList.toggle('theme-dark', state.theme !== 'light');
  }

  function applyFont() {
    const font = state.fontFamily.trim() || DEFAULT_FONT;
    elements.cvPreview.style.setProperty('--cv-font', font);
  }

  function handlePhotoUpload(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.identity.photo = reader.result;
      renderPreview();
    };
    reader.readAsDataURL(file);
  }

  function addSkillFromInputs() {
    const label = elements.skillLabel.value.trim();
    const level = Number(elements.skillLevel.value || 0);
    if (!label) {
      showToast('Ajoute un nom de compétence', 'info');
      return;
    }
    state.skills.push({ id: uid(), label, level: Math.max(0, Math.min(5, level)) });
    elements.skillLabel.value = '';
    elements.skillLevel.value = '3';
    renderSkills();
    renderPreview();
  }

  function renderSkills() {
    elements.skillsList.innerHTML = '';
    const frag = document.createDocumentFragment();
    state.skills.forEach(skill => {
      const chip = document.createElement('div');
      chip.className = 'skill-chip';
      chip.dataset.skillId = skill.id;
      chip.innerHTML = `
        <span>${escapeHtml(skill.label)}</span>
        <span class="level-dots">${Array.from({ length: 5 }, (_, i) => `<span class="${i < skill.level ? 'active' : ''}"></span>`).join('')}</span>
        <button type="button" aria-label="Supprimer ${escapeHtml(skill.label)}">✕</button>
      `;
      frag.appendChild(chip);
    });
    elements.skillsList.appendChild(frag);
  }

  function handleSkillActions(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const chip = button.closest('.skill-chip');
    const id = chip?.dataset.skillId;
    if (!id) return;
    state.skills = state.skills.filter(skill => skill.id !== id);
    renderSkills();
    renderPreview();
  }

  function addSectionItem(section) {
    const factory = {
      experiences: () => ({ id: uid(), role: '', company: '', period: '', location: '', missions: '' }),
      education: () => ({ id: uid(), degree: '', school: '', period: '', location: '', details: '' }),
      projects: () => ({ id: uid(), name: '', link: '', description: '' }),
      certificates: () => ({ id: uid(), title: '', issuer: '', year: '' }),
      languages: () => ({ id: uid(), name: '', level: '' })
    };
    if (!factory[section]) return;
    state[section].push(factory[section]());
    renderDynamicSection(section);
    renderPreview();
  }

  function renderDynamicSections() {
    Object.keys(elements.sectionContainers).forEach(section => renderDynamicSection(section));
  }

  function renderDynamicSection(section) {
    const container = elements.sectionContainers[section];
    if (!container) return;
    const config = SECTION_CONFIG[section];
    const items = state[section];
    if (!Array.isArray(items)) return;
    container.innerHTML = '';
    const frag = document.createDocumentFragment();
    items.forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'item-card';
      card.dataset.index = index;
      card.dataset.section = section;
      const title = config ? (item[config.fields[0]?.name] || `${config.title} ${index + 1}`) : `${section} ${index + 1}`;
      const controls = `
        <header>
          <h3>${escapeHtml(title || `${config?.title ?? 'Élément'} ${index + 1}`)}</h3>
          <div class="item-actions">
            <button type="button" data-move="up" aria-label="Monter">↑</button>
            <button type="button" data-move="down" aria-label="Descendre">↓</button>
            <button type="button" data-delete="true" aria-label="Supprimer">Suppr.</button>
          </div>
        </header>
      `;
      const fieldsHtml = config.fields.map(field => {
        const value = item[field.name] ?? '';
        const inputId = `${section}-${index}-${field.name}`;
        if (field.type === 'textarea') {
          return `
            <label for="${inputId}">${field.label}</label>
            <textarea id="${inputId}" name="${field.name}" rows="${field.rows ?? 3}" placeholder="${field.placeholder ?? ''}">${escapeHtml(value)}</textarea>
          `;
        }
        return `
          <label for="${inputId}">${field.label}</label>
          <input id="${inputId}" name="${field.name}" type="${field.type}" value="${escapeAttribute(value)}" placeholder="${field.placeholder ?? ''}">
        `;
      }).join('');
      card.innerHTML = controls + fieldsHtml;
      frag.appendChild(card);
    });
    container.appendChild(frag);
  }

  function handleDynamicInput(event) {
    const card = event.target.closest('.item-card');
    if (!card) return;
    const section = card.dataset.section;
    const index = Number(card.dataset.index);
    const name = event.target.name;
    if (!section || Number.isNaN(index) || !name) return;
    if (!Array.isArray(state[section]) || !state[section][index]) return;
    const value = event.target.type === 'textarea' ? event.target.value : event.target.value;
    state[section][index][name] = value;
    renderPreview();
  }

  function handleDynamicButtons(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const card = event.target.closest('.item-card');
    if (!card) return;
    const section = card.dataset.section;
    const index = Number(card.dataset.index);
    if (!Array.isArray(state[section])) return;

    if (button.dataset.delete) {
      state[section].splice(index, 1);
      renderDynamicSection(section);
      renderPreview();
      return;
    }

    if (button.dataset.move === 'up' && index > 0) {
      swap(state[section], index, index - 1);
      renderDynamicSection(section);
      renderPreview();
      return;
    }

    if (button.dataset.move === 'down' && index < state[section].length - 1) {
      swap(state[section], index, index + 1);
      renderDynamicSection(section);
      renderPreview();
    }
  }

  function swap(array, i, j) {
    [array[i], array[j]] = [array[j], array[i]];
  }

  function renderPreview() {
    const cv = elements.cvPreview;
    if (!cv) return;
    cv.className = `cv ${state.template} ${paletteClassPrefix}${state.palette}`;
    const headerPhoto = state.identity.photo
      ? `<img src="${state.identity.photo}" alt="Photo de ${escapeAttribute(state.identity.name || 'profil')}" loading="lazy">`
      : '';

    const contacts = buildContacts();
    const skills = state.skills.map(skill => `
      <span class="cv-skill">
        ${escapeHtml(skill.label)}
        <span class="dots">${Array.from({ length: 5 }, (_, i) => `<span style="width:0.45rem;height:0.45rem;border-radius:50%;background:${i < skill.level ? 'var(--accent)' : 'rgba(148,163,184,0.4)'}"></span>`).join('')}</span>
      </span>
    `).join('');

    const experiences = state.experiences.map(exp => renderEntry(exp, ['role', 'company', 'period', 'location', 'missions'])).join('');
    const education = state.education.map(item => renderEntry(item, ['degree', 'school', 'period', 'location', 'details'])).join('');
    const projects = state.projects.map(item => `
      <article class="cv-entry">
        <header>
          <span>${escapeHtml(item.name)}</span>
          ${item.link ? `<a href="${sanitizeUrl(item.link)}" target="_blank" rel="noopener">Voir</a>` : ''}
        </header>
        <p class="subline">${escapeHtml(item.description)}</p>
      </article>
    `).join('');

    const certificates = state.certificates.map(item => `
      <article class="cv-entry">
        <header>
          <span>${escapeHtml(item.title)}</span>
          <span>${escapeHtml(item.year)}</span>
        </header>
        <p class="subline">${escapeHtml(item.issuer)}</p>
      </article>
    `).join('');

    const languages = state.languages.map(item => `
      <article class="cv-entry">
        <header>
          <span>${escapeHtml(item.name)}</span>
          <span class="subline">${escapeHtml(item.level)}</span>
        </header>
      </article>
    `).join('');

    const interests = state.interests.split(',').map(i => i.trim()).filter(Boolean);

    const summarySection = state.identity.summary.trim() ? `
      <section class="cv-section">
        <h2>Résumé</h2>
        <p>${escapeHtml(state.identity.summary)}</p>
      </section>
    ` : '';

    const contactsSection = contacts ? `
      <section class="cv-section split">
        <h2>Contacts</h2>
        <div class="cv-contacts">${contacts}</div>
      </section>
    ` : '';

    const skillsSection = skills ? `
      <section class="cv-section">
        <h2>Compétences</h2>
        <div class="cv-skills">${skills}</div>
      </section>
    ` : '';

    const experiencesSection = experiences ? `
      <section class="cv-section">
        <h2>Expériences</h2>
        <div class="cv-column-grid">${experiences}</div>
      </section>
    ` : '';

    const educationSection = education ? `
      <section class="cv-section split">
        <h2>Formations</h2>
        <div class="cv-column-grid">${education}</div>
      </section>
    ` : '';

    const projectsSection = projects ? `
      <section class="cv-section split">
        <h2>Projets</h2>
        <div class="cv-column-grid">${projects}</div>
      </section>
    ` : '';

    const certificatesSection = certificates ? `
      <section class="cv-section split">
        <h2>Certificats</h2>
        <div class="cv-column-grid">${certificates}</div>
      </section>
    ` : '';

    const languagesSection = languages ? `
      <section class="cv-section split">
        <h2>Langues</h2>
        <div class="cv-column-grid">${languages}</div>
      </section>
    ` : '';

    const interestsSection = interests.length ? `
      <section class="cv-section">
        <h2>Centres d’intérêt</h2>
        <p>${escapeHtml(interests.join(' · '))}</p>
      </section>
    ` : '';

    cv.innerHTML = `
      <header class="cv-header">
        <div class="cv-photo">${headerPhoto}</div>
        <div class="cv-identity">
          <h1 class="cv-name">${escapeHtml(state.identity.name || 'Ton nom')}</h1>
          <p class="cv-title">${escapeHtml(state.identity.title || 'Titre professionnel')}</p>
        </div>
      </header>
      ${summarySection || '<section class="cv-section"><h2>Résumé</h2><p>Renseigne ton profil pour voir l’aperçu complet.</p></section>'}
      ${contactsSection}
      ${skillsSection}
      ${experiencesSection}
      ${educationSection}
      ${projectsSection}
      ${certificatesSection}
      ${languagesSection}
      ${interestsSection}
    `;
  }

  function buildContacts() {
    const items = [];
    if (state.contacts.email) {
      items.push(`<a href="mailto:${escapeAttribute(state.contacts.email)}">✉️ ${escapeHtml(state.contacts.email)}</a>`);
    }
    if (state.contacts.phone) {
      const tel = state.contacts.phone.replace(/\s+/g, '');
      items.push(`<a href="tel:${escapeAttribute(tel)}">📞 ${escapeHtml(state.contacts.phone)}</a>`);
    }
    if (state.contacts.website) {
      items.push(`<a href="${sanitizeUrl(state.contacts.website)}" target="_blank" rel="noopener">🌐 Site</a>`);
    }
    if (state.contacts.linkedin) {
      items.push(`<a href="${sanitizeUrl(state.contacts.linkedin)}" target="_blank" rel="noopener">🔗 LinkedIn</a>`);
    }
    if (state.contacts.github) {
      items.push(`<a href="${sanitizeUrl(state.contacts.github)}" target="_blank" rel="noopener">💻 GitHub</a>`);
    }
    if (state.contacts.address) {
      items.push(`📍 ${escapeHtml(state.contacts.address)}`);
    }
    return items.join('');
  }

  function renderEntry(item, fields) {
    if (!item) return '';
    const [titleField, subField, periodField, locationField, detailField] = fields;
    const bullets = detailField && item[detailField]
      ? item[detailField].split('\n').map(line => line.trim()).filter(Boolean)
      : [];
    const missions = (item.missions || '').split('\n').map(line => line.trim()).filter(Boolean);
    const listItems = missions.length
      ? `<ul>${missions.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`
      : bullets.length ? `<ul>${bullets.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>` : '';
    return `
      <article class="cv-entry">
        <header>
          <span>${escapeHtml(item[titleField] || '')}</span>
          <span>${escapeHtml(item[periodField] || '')}</span>
        </header>
        <p class="subline">${[item[subField], item[locationField]].filter(Boolean).map(escapeHtml).join(' · ')}</p>
        ${listItems}
      </article>
    `;
  }

  function exportJson() {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'profil.json';
    link.click();
    URL.revokeObjectURL(url);
    showToast('JSON sauvegardé.');
  }

  function importJson(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        Object.assign(state, structuredClone(DEFAULT_STATE), data);
        renderAll();
        showToast('Données importées.');
      } catch (error) {
        console.error(error);
        showToast('Fichier JSON invalide.', 'error');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  function resetState() {
    if (!window.confirm('Réinitialiser le formulaire ?')) return;
    Object.assign(state, structuredClone(DEFAULT_STATE));
    renderAll();
    showToast('Réinitialisé.');
  }

  function adjustZoom(delta) {
    previewScale = Math.min(1.2, Math.max(0.7, previewScale + delta));
    elements.cvPreview.style.setProperty('--preview-scale', previewScale.toFixed(2));
  }

  function setMobileTab(target) {
    const showPreview = target === 'preview';
    document.body.classList.toggle('show-preview', showPreview);
    elements.tabEdit.setAttribute('aria-selected', String(!showPreview));
    elements.tabPreview.setAttribute('aria-selected', String(showPreview));
  }

  function showToast(message, variant = 'success') {
    if (!elements.toastStack) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<strong>${variant === 'error' ? 'Erreur' : variant === 'info' ? 'Info' : 'OK'}</strong><span>${escapeHtml(message)}</span>`;
    elements.toastStack.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function loadSampleData() {
    Object.assign(state, structuredClone(DEFAULT_STATE), SAMPLE_DATA);
    renderAll();
    showToast('Exemple chargé !', 'info');
  }

  const SAMPLE_DATA = {
    template: 't-gradient',
    palette: 'royal',
    fontFamily: "'Inter', system-ui, sans-serif",
    identity: {
      photo: '',
      name: 'Issoufou Abdou Chefou',
      title: 'Ingénieur civil & Développeur Flutter',
      summary: `Ingénieur civil passionné par la digitalisation des chantiers et la qualité des ouvrages. \nExpert Flutter avec une expérience confirmée dans la conception d’applications métiers dédiées au BTP. \nSolide pratique en calcul de structures béton armé, modélisation BIM et pilotage de projets multi-échelles. \nAmbition : créer des produits hybrides liant ingénierie et technologie pour fiabiliser les chantiers africains.`
    },
    contacts: {
      email: 'issoufou.abdou@example.com',
      phone: '+227 90 00 00 00',
      website: 'https://issoufou.dev',
      linkedin: 'https://linkedin.com/in/issoufou-abdou',
      github: 'https://github.com/issoufou-abdou',
      address: 'Plateau, Niamey — Niger'
    },
    skills: [
      ['Flutter', 5],
      ['Dart', 5],
      ['Python', 4],
      ['Revit & BIM 360', 4],
      ['Calcul béton armé', 5],
      ['Quantités & DQE', 5],
      ['Gestion de chantier', 4],
      ['Docker', 3],
      ['Git & CI/CD', 4],
      ['Firebase', 4],
      ['REST APIs', 4],
      ['PowerBI', 3],
      ['Leadership agile', 4]
    ].map(([label, level]) => ({ id: uid(), label, level })),
    experiences: [
      {
        id: uid(),
        role: 'Lead Engineer & Flutter Dev',
        company: 'Sahel Structures',
        period: '2022 – Aujourd’hui',
        location: 'Niamey, Niger / Remote',
        missions: `Pilotage du développement d’une suite Flutter pour contrôle qualité béton.\nMise en place d’un pipeline CI/CD et intégration Firebase.\nCoordination des études d’exécution (DAL, voiles, dalles) pour 4 chantiers majeurs.\nOptimisation des métrés via scripts Python & Revit Dynamo.`
      },
      {
        id: uid(),
        role: 'Ingénieur études & méthodes',
        company: 'GeoBat Afrique',
        period: '2019 – 2022',
        location: 'Niamey, Niger',
        missions: `Conception et dimensionnement de structures béton armé (ouvrages hydrauliques et tertiaires).\nProduction de DQE et planning détaillé pour appels d’offres régionaux.\nMise en place d’un référentiel BIM 360 et formation de 12 projeteurs.\nSuivi de chantier : reporting QSE, coordination entreprises.`
      },
      {
        id: uid(),
        role: 'Développeur Flutter freelance',
        company: 'Projets internationaux',
        period: '2017 – 2019',
        location: 'Remote',
        missions: `Réalisation d’une application mobile de suivi de chantier (Flutter, GraphQL).\nIntégration de modules cartographiques (Mapbox) et synchronisation hors-ligne.\nAccompagnement UX pour une plateforme de formation technique.`
      }
    ],
    education: [
      {
        id: uid(),
        degree: 'Master Ingénierie civile & structures',
        school: 'Université Abdou Moumouni de Niamey',
        period: '2014 – 2019',
        location: 'Niamey, Niger',
        details: 'Major de promotion – mémoire sur l’optimisation des dalles champignons en climat sahélien.'
      },
      {
        id: uid(),
        degree: 'Certificat Développement Mobile Flutter',
        school: 'OpenClassrooms',
        period: '2018',
        location: 'Remote',
        details: 'Spécialisation UX mobile + Firebase, publication de 2 apps sur Play Store.'
      }
    ],
    projects: [
      {
        id: uid(),
        name: 'BatiTrack',
        link: 'https://github.com/issoufou-abdou/batitrack',
        description: 'Application Flutter multiplateforme pour suivi qualité béton (photos, fiches essais, signatures).'
      },
      {
        id: uid(),
        name: 'Quantiflow',
        link: 'https://issoufou.dev/quantiflow',
        description: 'Script Python + PowerBI pour automatiser les quantités et DQE sur projets routiers.'
      },
      {
        id: uid(),
        name: 'Sahel BIM Hub',
        link: 'https://github.com/issoufou-abdou/sahel-bim-hub',
        description: 'Kit de gabarits Revit et workflows Dynamo pour bureaux d’études sahéliens.'
      }
    ],
    certificates: [
      { id: uid(), title: 'PMP – Project Management Professional', issuer: 'PMI', year: '2021' },
      { id: uid(), title: 'Autodesk Certified Professional: Revit', issuer: 'Autodesk', year: '2020' }
    ],
    languages: [
      { id: uid(), name: 'Français', level: 'Bilingue' },
      { id: uid(), name: 'Anglais', level: 'Courant professionnel' },
      { id: uid(), name: 'Arabe', level: 'Intermédiaire' }
    ],
    interests: 'Photographie de chantier, Cyclisme gravel, Veille technologique, Initiatives open-source'
  };

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>\"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function escapeAttribute(str) {
    return escapeHtml(str).replace(/`/g, '&#96;');
  }

  function sanitizeUrl(url) {
    try {
      const parsed = new URL(url, location.origin);
      if (['http:', 'https:'].includes(parsed.protocol)) {
        return parsed.href;
      }
    } catch (error) {
      console.warn('URL invalide', url);
    }
    return '#';
  }

  document.addEventListener('DOMContentLoaded', init);

  /*
  Tests manuels recommandés :
  - Changement de template / palette / police → aperçu mis à jour instantanément.
  - Ajout, édition, suppression, réordonnancement des sections (compétences, expériences, formations, projets, certificats, langues).
  - Upload photo → aperçu recadre correctement.
  - Sauvegarde JSON → fichier profil.json téléchargé ; chargement JSON restaure l’état.
  - Export PDF (print) → une page A4 nette, UI masquée, marges correctes.
  - Responsive : desktop (éditeur + aperçu) et mobile (onglets Éditer/ Aperçu).
  - Accessibilité : navigation clavier, focus visible, contraste suffisant.
  - Console JS exempte d’erreurs.
  */
})();
