document.addEventListener('DOMContentLoaded', () => {

    // Custom Cursor tracking
    const cursor = document.getElementById('custom-cursor');
    if (cursor) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        // Add hover effect to interactive elements
        const makeInteractive = () => {
            document.querySelectorAll('a, button, input, textarea, .glass-card, .ptag').forEach(el => {
                el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
                el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
            });
        };
        makeInteractive(); // Initial call

        // Expose function globally so we can re-attach after dynamic content loads
        window.makeCursorInteractive = makeInteractive;
    }

    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Scroll Reveal Intersection Observer
    const reveals = document.querySelectorAll('.reveal');
    const resetObserver = () => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');

                    // Specific logic for skill bars if they come into view
                    const bars = entry.target.querySelectorAll('.skill-bar-fill');
                    bars.forEach(bar => {
                        const targetWidth = bar.getAttribute('data-width');
                        bar.style.width = targetWidth + '%';
                    });
                }
            });
        }, { threshold: 0.1 });
        document.querySelectorAll('.reveal').forEach(r => observer.observe(r));
    };
    resetObserver();
    window.resetObserver = resetObserver;

    // Fetch Dynamic Data from backend
    fetchProfile();
    fetchSkills();
    fetchProjects();

    // Setup Contact Form
    const contactForm = document.getElementById('user-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Sending... <i class="ph ph-spinner-gap"></i>';

            try {
                const res = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: document.getElementById('fc-name').value,
                        email: document.getElementById('fc-email').value,
                        message: document.getElementById('fc-msg').value
                    })
                });

                if (res.ok) {
                    document.getElementById('form-feedback').innerHTML = '<span style="color: #00f0ff">Message sent successfully!</span>';
                    contactForm.reset();
                } else {
                    document.getElementById('form-feedback').innerHTML = '<span style="color: #ff3366">Failed to send message.</span>';
                }
            } catch (err) {
                document.getElementById('form-feedback').innerHTML = '<span style="color: #ff3366">Network Error.</span>';
            }

            setTimeout(() => {
                btn.innerHTML = originalText;
                document.getElementById('form-feedback').innerHTML = '';
            }, 3000);
        });
    }

    // Optional 3D Matrix effect mimicking the screenshots background texture
    if (window.THREE) {
        initThreeJSBackground();
    }
});

async function fetchProfile() {
    try {
        const res = await fetch('/api/profile');
        const data = await res.json();

        if (data) {
            document.getElementById('nav-name').innerText = data.name.toUpperCase().replace(' ', '.');
            document.getElementById('hero-name').innerText = data.name.toUpperCase();
            document.getElementById('hero-name').setAttribute('data-text', data.name.toUpperCase());
            document.getElementById('hero-title-tag').innerText = data.title.toUpperCase();
            document.getElementById('about-desc').innerText = data.about;

            document.getElementById('contact-email').innerText = data.email;
            document.getElementById('contact-phone').innerText = data.phone;
            document.getElementById('contact-loc').innerText = data.location;
        }
    } catch (e) { console.error('Error fetching profile', e); }
}

async function fetchSkills() {
    try {
        const res = await fetch('/api/skills');
        const skills = await res.json();
        const grid = document.getElementById('skills-grid');

        if (skills.length > 0) {
            // Group by category
            const categories = {};
            skills.forEach(s => {
                if (!categories[s.category]) categories[s.category] = [];
                categories[s.category].push(s);
            });

            grid.innerHTML = '';

            for (let cat in categories) {
                // Determine icon based on category loosely
                let icon = 'ph-code';
                if (cat.toLowerCase().includes('front')) icon = 'ph-browser';
                if (cat.toLowerCase().includes('back')) icon = 'ph-database';
                if (cat.toLowerCase().includes('ai')) icon = 'ph-cpu';

                const catElement = document.createElement('div');
                catElement.className = 'skill-category-card glass-card';

                let catHTML = `
                    <div class="skill-category-header">
                        <div class="skill-category-icon"><i class="ph ${icon}"></i></div>
                        <h3 class="skill-category-title">${cat}</h3>
                    </div>
                `;

                categories[cat].forEach(skill => {
                    catHTML += `
                        <div class="skill-item">
                            <div class="skill-name">
                                <span>${skill.name}</span>
                            </div>
                            <div class="skill-bar-bg">
                                <div class="skill-bar-fill" data-width="${skill.proficiency}" style="width: 0%;"></div>
                            </div>
                        </div>
                    `;
                });

                catElement.innerHTML = catHTML;
                grid.appendChild(catElement);
            }
        }
        window.makeCursorInteractive();
    } catch (e) { console.error('Error fetching skills', e); }
}

async function fetchProjects() {
    try {
        const res = await fetch('/api/projects');
        const projects = await res.json();
        const container = document.getElementById('projects-container');

        if (projects.length > 0) {
            container.innerHTML = '';
            projects.forEach(p => {
                const tagsHTML = p.tech_stack ? p.tech_stack.split(',').map(tag => `<span class="ptag">${tag.trim()}</span>`).join('') : '';

                container.innerHTML += `
                    <div class="project-card glass-card">
                        <div class="project-img-wrapper">
                            <div class="project-img-placeholder">
                                <i class="ph ph-image"></i>
                            </div>
                        </div>
                        <div class="project-content">
                            <h3 class="project-title">${p.title}</h3>
                            <p class="project-desc">${p.description}</p>
                            <div class="project-tags">
                                ${tagsHTML}
                            </div>
                            <div class="project-links">
                                <a href="${p.link || '#'}" target="_blank">View Details</a>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
        window.makeCursorInteractive();
    } catch (e) { console.error('Error fetching projects', e); }
}

function initThreeJSBackground() {
    // Very subtle starry/dust background
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.zIndex = '-1';
    renderer.domElement.style.pointerEvents = 'none';

    document.getElementById('hero').appendChild(renderer.domElement);

    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 700;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 10;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const material = new THREE.PointsMaterial({
        size: 0.005,
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.5
    });

    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);

    camera.position.z = 2;

    let mouseX = 0;
    let mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX / window.innerWidth - 0.5;
        mouseY = e.clientY / window.innerHeight - 0.5;
    });

    const animate = () => {
        requestAnimationFrame(animate);
        particlesMesh.rotation.y += 0.001;
        particlesMesh.rotation.x += 0.001;

        particlesMesh.rotation.y += mouseX * 0.01;
        particlesMesh.rotation.x += mouseY * 0.01;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
