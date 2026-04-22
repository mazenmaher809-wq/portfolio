// --- Data for dynamic generation ---
const journeySteps = [
  { year: '2021', title: 'First Code', desc: 'Started my first code.' },
  { year: '2025', title: 'Computer Science', desc: 'Joined the faculty of computer science and information technology at Innovation University.' },
  { year: '2026', title: 'Quantix', desc: 'A member at Quantix software company.' }
];

document.addEventListener("DOMContentLoaded", () => {
  // --- Loading Screen ---
  const loadingScreen = document.getElementById("loading-screen");
  const progressBar = document.querySelector(".progress-bar");

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        if (loadingScreen) loadingScreen.style.opacity = '0';
        setTimeout(() => { if (loadingScreen) loadingScreen.remove() }, 800);
        initGfx(); // Start heavy graphics after load
      }, 500);
    }
    if (progressBar) progressBar.style.width = `${progress}%`;
  }, 100);

  // --- Populate Dynamic Content From Backend ---
  async function fetchDynamicData() {
    try {
      const pRes = await fetch('/api/profile');
      const profile = await pRes.json();
      if (profile && profile.about) {
        const aboutP = document.querySelector('.about-content p');
        if (aboutP) aboutP.innerText = profile.about;

        const navName = document.getElementById('nav-name');
        if (navName && profile.name) navName.innerText = profile.name.toUpperCase().replace(' ', '.');
      }

      const sRes = await fetch('/api/skills');
      const skillsData = await sRes.json();
      const skillsGrid = document.querySelector('.skills-grid');
      if (skillsGrid) {
        skillsGrid.innerHTML = '';
        skillsData.forEach(skill => {
          skillsGrid.innerHTML += `
            <div class="skill-card glass-card">
              <i class="ph ph-code skill-icon"></i>
              <span>${skill.name}</span>
              <div style="font-size:0.8rem; margin-top:5px; color:var(--text-secondary);">${skill.proficiency}%</div>
            </div>
          `;
        });
      }

      const prRes = await fetch('/api/projects');
      const projectsData = await prRes.json();
      const projectsGrid = document.querySelector('.projects-grid');
      if (projectsGrid) {
        projectsGrid.innerHTML = '';
        projectsData.forEach(project => {
          const icon = project.image_url || 'ph-browser';
          projectsGrid.innerHTML += `
            <div class="project-card glass-card">
              <div class="project-img">
                <i class="ph ${icon}"></i>
              </div>
              <div class="project-info">
                <h3>${project.title}</h3>
                <p>${project.description}</p>
                <div class="project-tags">
                  ${project.tech_stack ? project.tech_stack.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('') : ''}
                </div>
                <div class="project-links">
                  <a href="${project.link || '#'}" class="btn btn-primary" target="_blank"><i class="ph ph-arrow-square-out"></i> Live</a>
                </div>
              </div>
            </div>
          `;
        });
      }
    } catch (err) {
      console.error('Error fetching dynamic data:', err);
    }
  }
  fetchDynamicData();

  const timelineContainer = document.querySelector('.timeline');
  if (timelineContainer && journeySteps.length > 0) {
    journeySteps.forEach(step => {
      timelineContainer.innerHTML += `
        <div class="timeline-item">
          <div class="timeline-content glass-card">
            <span style="color: var(--accent-blue); font-weight: bold; font-family: Outfit;">${step.year}</span>
            <h3 style="margin-top: 5px; margin-bottom: 10px;">${step.title}</h3>
            <p style="color: var(--text-secondary); font-size: 0.95rem;">${step.desc}</p>
          </div>
        </div>
      `;
    });
  }

  // --- Custom Cursor ---
  const cursor = document.getElementById('custom-cursor');
  if (cursor) {
    document.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    });

    const interactiveElements = document.querySelectorAll('a, button, input, textarea, .glass-card, li');
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });
  }

  // --- Navbar Scroll Effect ---
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    });
  }

  // --- Command Palette ---
  const cmdOverlay = document.getElementById('command-palette-overlay');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.querySelectorAll('#cmd-list li');

  if (cmdOverlay && cmdInput) {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        cmdOverlay.classList.remove('hidden');
        cmdInput.focus();
      }
      if (e.key === 'Escape') {
        cmdOverlay.classList.add('hidden');
      }
    });

    cmdOverlay.addEventListener('click', (e) => {
      if (e.target === cmdOverlay) cmdOverlay.classList.add('hidden');
    });

    cmdList.forEach(li => {
      li.addEventListener('click', () => {
        const action = li.dataset.action;
        cmdOverlay.classList.add('hidden');
        if (action === 'Home') window.scrollTo(0, 0);
        else if (action === 'GitHub') window.open('https://github.com', '_blank');
        else {
          const target = document.getElementById(action.toLowerCase());
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    cmdInput.addEventListener('input', (e) => {
      const val = e.target.value.toLowerCase();
      cmdList.forEach(li => {
        if (li.innerText.toLowerCase().includes(val)) li.style.display = 'flex';
        else li.style.display = 'none';
      });
    });
  }

  // --- Scroll Reveal Animation ---
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(reveal => observer.observe(reveal));

  // --- Contact Form ---
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector('button');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<span>Sending...</span> <i class="ph ph-spinner-gap"></i>';
      btn.style.background = 'var(--accent-purple)';

      try {
        const nameField = document.getElementById('name');
        const emailField = document.getElementById('email');
        const msgField = document.getElementById('message');

        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameField ? nameField.value : '',
            email: emailField ? emailField.value : '',
            message: msgField ? msgField.value : ''
          })
        });

        if (res.ok) {
          btn.innerHTML = '<span>Transmission Sent</span> <i class="ph ph-check"></i>';
          btn.style.background = 'linear-gradient(90deg, #00d2ff, #00b09b)';
        } else {
          btn.innerHTML = '<span>Failed</span> <i class="ph ph-warning"></i>';
          btn.style.background = '#ff3366';
        }

        setTimeout(() => {
          e.target.reset();
          btn.innerHTML = originalText;
          btn.style.background = '';
        }, 3000);
      } catch (err) {
        btn.innerHTML = '<span>Error</span> <i class="ph ph-x"></i>';
        btn.style.background = '#ff3366';
        setTimeout(() => {
          e.target.reset();
          btn.innerHTML = originalText;
          btn.style.background = '';
        }, 3000);
      }
    });
  }
});

function initGfx() {
  // --- Typed.js ---
  if (window.Typed) {
    new Typed('#typed-text', {
      strings: [
        'Programmer',
        'Software Developer',
        'Problem Solver',
        'Future Tech Engineer'
      ],
      typeSpeed: 50,
      backSpeed: 30,
      backDelay: 2000,
      loop: true,
      cursorChar: '|',
      autoInsertCss: true
    });
  }

  // --- tsParticles ---
  if (window.tsParticles) {
    tsParticles.load("tsparticles", {
      fpsLimit: 60,
      particles: {
        color: { value: ["#00d2ff", "#9d00ff", "#ffffff"] },
        links: {
          color: "#00d2ff",
          distance: 150,
          enable: true,
          opacity: 0.2,
          width: 1
        },
        move: {
          enable: true,
          speed: 1.5,
          direction: "none",
          random: false,
          straight: false,
          outModes: "out"
        },
        number: { density: { enable: true, area: 800 }, value: 50 },
        opacity: { value: 0.4 },
        shape: { type: "circle" },
        size: { value: { min: 1, max: 3 } }
      },
      interactivity: {
        events: {
          onHover: { enable: true, mode: "grab" },
          onClick: { enable: true, mode: "push" },
          resize: true
        },
        modes: {
          grab: { distance: 160, links: { opacity: 0.5 } },
          push: { quantity: 3 }
        }
      },
      background: { color: "transparent" }
    });
  }

  // --- Three.js 3D Object ---
  const container = document.getElementById('canvas-container');
  if (container && window.THREE) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });

    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(2, 0);

    const material = new THREE.MeshBasicMaterial({
      color: 0x00d2ff,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });

    const coreMaterial = new THREE.MeshPhongMaterial({
      color: 0x9d00ff,
      emissive: 0x330088,
      transparent: true,
      opacity: 0.85,
      flatShading: true
    });

    const mesh = new THREE.Mesh(geometry, material);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), coreMaterial);

    scene.add(mesh);
    scene.add(core);

    const light = new THREE.PointLight(0xffffff, 1, 100);
    light.position.set(10, 10, 10);
    scene.add(light);

    const blueLight = new THREE.PointLight(0x00d2ff, 2, 50);
    blueLight.position.set(-5, 5, 5);
    scene.add(blueLight);

    const purpleLight = new THREE.PointLight(0x9d00ff, 2, 50);
    purpleLight.position.set(5, -5, 5);
    scene.add(purpleLight);

    const ambientLight = new THREE.AmbientLight(0x202020);
    scene.add(ambientLight);

    camera.position.z = 5.5;

    let mouseX = 0;
    let mouseY = 0;

    let targetRotationX = 0;
    let targetRotationY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

      targetRotationY = mouseX * 0.5;
      targetRotationX = mouseY * 0.5;
    });

    const animate = function () {
      requestAnimationFrame(animate);

      mesh.rotation.y += 0.003;
      mesh.rotation.x += 0.002;

      core.rotation.y -= 0.002;
      core.rotation.x -= 0.003;

      mesh.rotation.x += (targetRotationX - mesh.rotation.x) * 0.05;
      mesh.rotation.y += (targetRotationY - mesh.rotation.y) * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    window.addEventListener('resize', () => {
      if (container) {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      }
    });
  }
}
