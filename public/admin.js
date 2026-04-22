// Auth Check
async function checkAuth() {
    const res = await fetch('/api/check-auth');
    const data = await res.json();
    if (!data.authenticated) window.location.href = '/login';
    else loadData();
}

document.getElementById('logout-btn').addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login';
});

// Content Loading
async function loadData() {
    // Load Profile
    const pRes = await fetch('/api/profile');
    const profile = await pRes.json();
    document.getElementById('p-name').value = profile.name;
    document.getElementById('p-title').value = profile.title;
    document.getElementById('p-about').value = profile.about;
    document.getElementById('p-email').value = profile.email;
    document.getElementById('p-phone').value = profile.phone;
    document.getElementById('p-location').value = profile.location;
    document.getElementById('p-github').value = profile.github;
    document.getElementById('p-linkedin').value = profile.linkedin;

    // Load Messages
    const mRes = await fetch('/api/admin/messages');
    const messages = await mRes.json();
    document.getElementById('messages-list').innerHTML = messages.map(m => `
<div class="list-item">
  <div>
    <strong>${m.name} (${m.email})</strong><br>
    <small>${m.message}</small>
  </div>
  <button class="del-msg-btn" data-id="${m.id}"><i class="ph ph-trash"></i></button>
</div>
`).join('');

    // Load Skills
    const sRes = await fetch('/api/skills');
    const skills = await sRes.json();
    document.getElementById('skills-list').innerHTML = skills.map(s => `
<div class="list-item">
  <span>[${s.category}] ${s.name} (${s.proficiency}%)</span>
  <button class="del-skill-btn" data-id="${s.id}"><i class="ph ph-trash"></i></button>
</div>
`).join('');

    // Load Projects
    const prRes = await fetch('/api/projects');
    const projects = await prRes.json();
    document.getElementById('projects-list').innerHTML = projects.map(p => `
<div class="list-item">
  <span>${p.title}</span>
  <button class="del-project-btn" data-id="${p.id}"><i class="ph ph-trash"></i></button>
</div>
`).join('');
}

// Handlers
document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: document.getElementById('p-name').value,
            title: document.getElementById('p-title').value,
            about: document.getElementById('p-about').value,
            email: document.getElementById('p-email').value,
            phone: document.getElementById('p-phone').value,
            location: document.getElementById('p-location').value,
            github: document.getElementById('p-github').value,
            linkedin: document.getElementById('p-linkedin').value
        })
    });
    alert('Profile Saved!');
});

document.getElementById('skills-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            category: document.getElementById('s-category').value,
            name: document.getElementById('s-name').value,
            proficiency: document.getElementById('s-prof').value
        })
    });
    document.getElementById('skills-form').reset();
    loadData();
});

document.getElementById('projects-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: document.getElementById('pr-title').value,
            description: document.getElementById('pr-desc').value,
            tech_stack: document.getElementById('pr-tech').value,
            image_url: document.getElementById('pr-img').value,
            link: document.getElementById('pr-link').value
        })
    });
    document.getElementById('projects-form').reset();
    loadData();
});

// For inline handlers (onclick) to work in CSP, we should actually use event listeners.
// But wait, the admin.html has inline onclick="delMessage(${m.id})" which will ALSO be blocked by CSP helmet!
// Let me refactor the UI a bit to use event delegation or attach listeners properly.
window.delMessage = async function (id) {
    if (confirm('Delete message?')) {
        await fetch('/api/admin/messages/' + id, { method: 'DELETE' });
        loadData();
    }
}
window.delSkill = async function (id) {
    if (confirm('Delete skill?')) {
        await fetch('/api/admin/skills/' + id, { method: 'DELETE' });
        loadData();
    }
}
window.delProject = async function (id) {
    if (confirm('Delete project?')) {
        await fetch('/api/admin/projects/' + id, { method: 'DELETE' });
        loadData();
    }
}

// Since onclick inside innerHTML won't work with strict CSP, we must use event delegation.
document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.classList.contains('del-msg-btn')) {
        delMessage(btn.dataset.id);
    } else if (btn.classList.contains('del-skill-btn')) {
        delSkill(btn.dataset.id);
    } else if (btn.classList.contains('del-project-btn')) {
        delProject(btn.dataset.id);
    }
});

checkAuth();
