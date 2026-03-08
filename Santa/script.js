// Solo Leveling Tracker System
(function() {
    // Core data structure
    const tasks = {
        day: [
            "Complete one focused work block",
            "Exercise for 20 minutes",
            "Read for 15 minutes",
            "Meditate for 10 minutes",
            "Drink 8 glasses of water"
        ],
        week: [
            "Finish one major target",
            "Review weekly progress",
            "Plan next week goals",
            "Learn a new skill",
            "Network with 3 people"
        ],
        month: [
            "Deliver one milestone project",
            "Audit personal growth",
            "Set next month roadmap",
            "Complete online course",
            "Read one book"
        ]
    };

    // State management
    let state = loadState();
    
    // Initialize app
    function init() {
        renderTasks();
        bindEvents();
        updateAll();
        setupMobileMenu();
        setupSmoothScroll();
    }

    // Load state from localStorage
    function loadState() {
        try {
            const raw = localStorage.getItem("solo_tracker_state");
            if (!raw) return defaultState();
            const parsed = JSON.parse(raw);
            return {
                done: parsed.done || {},
                slots: Number(parsed.slots || 0)
            };
        } catch (e) {
            console.warn("Failed to load state, using defaults");
            return defaultState();
        }
    }

    // Default state
    function defaultState() {
        return { done: {}, slots: 0 };
    }

    // Save state to localStorage
    function saveState() {
        try {
            localStorage.setItem("solo_tracker_state", JSON.stringify(state));
        } catch (e) {
            console.error("Failed to save state:", e);
        }
    }

    // Render all tasks
    function renderTasks() {
        const host = document.getElementById("todo-grid");
        if (!host) return;
        
        host.innerHTML = "";
        
        Object.entries(tasks).forEach(([period, taskList]) => {
            const col = document.createElement("div");
            col.className = "todo-col";
            col.innerHTML = `<h3>${period.toUpperCase()}</h3>`;

            taskList.forEach((label, idx) => {
                const id = `${period}-${idx}`;
                const row = document.createElement("label");
                row.className = "task-item";
                
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.dataset.taskId = id;
                checkbox.checked = Boolean(state.done[id]);
                
                const span = document.createElement("span");
                span.textContent = label;
                
                const deleteBtn = document.createElement("span");
                deleteBtn.className = "delete-task";
                deleteBtn.innerHTML = "×";
                deleteBtn.dataset.period = period;
                deleteBtn.dataset.index = idx;
                
                row.appendChild(checkbox);
                row.appendChild(span);
                row.appendChild(deleteBtn);
                col.appendChild(row);
            });
            
            host.appendChild(col);
        });
        
        // Add delete event listeners
        document.querySelectorAll(".delete-task").forEach(btn => {
            btn.addEventListener("click", handleDeleteTask);
        });
    }

    function handleDeleteTask(e) {
        e.stopPropagation();
        const period = e.target.dataset.period;
        const index = parseInt(e.target.dataset.index);
        
        if (confirm("Delete this task?")) {
            // Remove from tasks array
            tasks[period].splice(index, 1);
            
            // Re-index state
            const newState = {};
            Object.keys(state.done).forEach(key => {
                const [keyPeriod, keyIndex] = key.split('-');
                if (keyPeriod === period) {
                    const oldIndex = parseInt(keyIndex);
                    if (oldIndex < index) {
                        newState[key] = state.done[key];
                    } else if (oldIndex > index) {
                        newState[`${period}-${oldIndex - 1}`] = state.done[key];
                    }
                } else {
                    newState[key] = state.done[key];
                }
            });
            state.done = newState;
            
            saveState();
            renderTasks();
            updateAll();
        }
    }

    // Bind all event listeners
    function bindEvents() {
        // Task checkboxes
        const todoGrid = document.getElementById("todo-grid");
        if (todoGrid) {
            todoGrid.addEventListener("change", handleTaskToggle);
        }

        // Buy slot button
        const buyBtn = document.getElementById("buy-slot-btn");
        if (buyBtn) {
            buyBtn.addEventListener("click", handleBuySlot);
        }

        // Add task button
        const addTaskBtn = document.getElementById("add-task-btn");
        if (addTaskBtn) {
            addTaskBtn.addEventListener("click", handleAddTask);
        }

        // 3D card effect
        const card = document.getElementById("inventory-card");
        if (card) {
            card.addEventListener("mousemove", handleCardMouseMove);
            card.addEventListener("mouseleave", handleCardMouseLeave);
        }

        // AI generate button
        const aiBtn = document.getElementById("ai-generate-btn");
        if (aiBtn) {
            aiBtn.addEventListener("click", handleAIGenerate);
        }

        // Mobile menu
        const mobileMenu = document.querySelector(".mobile-menu");
        if (mobileMenu) {
            mobileMenu.addEventListener("click", toggleMobileMenu);
        }
    }

    // Handle task toggle
    function handleTaskToggle(e) {
        const target = e.target;
        if (!target || target.type !== "checkbox") return;
        
        const id = target.dataset.taskId;
        if (!id) return;
        
        state.done[id] = target.checked;
        saveState();
        updateAll();
    }

    // Handle buy slot
    function handleBuySlot() {
        const coins = calculateCoins();
        if (coins < 50) {
            alert("Not enough coins for additional slot.");
            return;
        }
        state.slots += 1;
        saveState();
        updateAll();
    }

    // Handle adding new task
    function handleAddTask() {
        const period = document.getElementById("task-period").value;
        const newTask = document.getElementById("new-task-input").value.trim();
        
        if (!newTask) {
            alert("Please enter a task description");
            return;
        }
        
        // Add to tasks object
        if (tasks[period]) {
            tasks[period].push(newTask);
            
            // Clear input
            document.getElementById("new-task-input").value = "";
            
            // Re-render tasks
            renderTasks();
            
            // Show success message
            alert(`Task added to ${period} tasks!`);
        }
    }

    // Handle 3D card mouse move
    function handleCardMouseMove(e) {
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
        card.style.transform = `perspective(800px) rotateY(${x.toFixed(2)}deg) rotateX(${y.toFixed(2)}deg)`;
    }

    // Handle 3D card mouse leave
    function handleCardMouseLeave(e) {
        e.currentTarget.style.transform = "perspective(800px) rotateY(0deg) rotateX(0deg)";
    }

    // Handle AI generate
    function handleAIGenerate() {
        const input = document.getElementById("ai-input");
        const response = document.getElementById("ai-response");
        
        if (!input || !response) return;
        
        const text = input.value.trim().toLowerCase();
        const pending = getPendingTasks();
        
        let message = "Next best move: " + (pending[0] || "Maintain streak and add one stretch goal.");
        
        if (text.includes("tired")) {
            message += " You mentioned being tired, so start with a low-intensity task first.";
        }
        if (text.includes("study") || text.includes("learn")) {
            message += " Keep one deep-study block tomorrow.";
        }
        if (text.includes("skip") || text.includes("miss")) {
            message += " Recover missed tasks with one focused sprint today.";
        }
        if (text.includes("workout") || text.includes("exercise")) {
            message += " Great job on the workout! Stay consistent.";
        }
        if (text.includes("work") || text.includes("project")) {
            message += " Your work ethic is showing. Consider breaking down complex tasks.";
        }
        
        response.textContent = message;
    }

    // Toggle mobile menu
    function toggleMobileMenu() {
        const navCenter = document.getElementById("nav-center");
        const navRight = document.getElementById("nav-right");
        
        if (navCenter && navRight) {
            navCenter.classList.toggle("show");
            navRight.classList.toggle("show");
        }
    }

    // Setup smooth scroll for anchor links
    function setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if (targetId === "#") return;
                
                const target = document.querySelector(targetId);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    
                    // Close mobile menu if open
                    const navCenter = document.getElementById("nav-center");
                    const navRight = document.getElementById("nav-right");
                    if (navCenter && navRight) {
                        navCenter.classList.remove("show");
                        navRight.classList.remove("show");
                    }
                }
            });
        });
    }

    // Setup mobile menu
    function setupMobileMenu() {
        // Responsive mobile menu is fully controlled by style.css.
    }

    // Update all UI elements
    function updateAll() {
        const dayPct = percentDone("day");
        const weekPct = percentDone("week");
        const monthPct = percentDone("month");
        const overallPct = Math.round((dayPct + weekPct + monthPct) / 3);
        const coins = calculateCoins();

        // Update status
        setText("status-day", dayPct + "%");
        setText("status-week", weekPct + "%");
        setText("status-month", monthPct + "%");
        
        // Update coins and slots
        setText("coins-count", Math.max(0, coins));
        setText("slot-count", state.slots);
        
        // Update rewards
        setText("reward-day", dayPct === 100 ? "Unlocked: Daily Chest" : "Locked");
        setText("reward-week", weekPct === 100 ? "Unlocked: Weekly Crate" : "Locked");
        setText("reward-month", monthPct === 100 ? "Unlocked: Monthly Relic" : "Locked");
        
        // Update title and slogan
        setText("rank-title", getRankFromPercent(overallPct));
        setText("levelup-title", getSloganFromPercent(overallPct));
        setText("inventory-details", getInventoryText(dayPct, weekPct, monthPct));
    }

    // Helper to set text content safely
    function setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    // Calculate percentage done for a period
    function percentDone(period) {
        if (!tasks[period]) return 0;
        
        const total = tasks[period].length;
        if (total === 0) return 0;
        
        const done = tasks[period].filter((_, idx) => state.done[`${period}-${idx}`]).length;
        return Math.round((done / total) * 100);
    }

    // Calculate total completed tasks
    function totalCompleted() {
        return Object.values(state.done).filter(Boolean).length;
    }

    // Calculate coins
    function calculateCoins() {
        return totalCompleted() * 10 - state.slots * 50;
    }

    // Get rank based on percentage
    function getRankFromPercent(pct) {
        if (pct >= 100) return "Mythic Rank Holder";
        if (pct >= 80) return "S-Rank Holder";
        if (pct >= 60) return "A-Rank Holder";
        if (pct >= 40) return "Rising Hunter";
        return "Novice Hunter";
    }

    // Get slogan based on percentage
    function getSloganFromPercent(pct) {
        if (pct >= 100) return "MAX CLEAR. YOU RULE THE SYSTEM.";
        if (pct >= 80) return "Almost peak. One final push.";
        if (pct >= 60) return "Strong momentum. Keep climbing.";
        if (pct >= 40) return "Good grind. Stay consistent.";
        return "Rise and grind. Arise stronger every task.";
    }

    // Get inventory text based on completion
    function getInventoryText(day, week, month) {
        if (month === 100) return "Monthly Relic equipped. Massive progress aura active.";
        if (week === 100) return "Weekly Crate equipped. Focus and discipline buff active.";
        if (day === 100) return "Daily Chest equipped. Streak buff active.";
        return "No active boost yet. Complete tasks to activate progression boosts.";
    }

    // Get pending tasks
    function getPendingTasks() {
        const pending = [];
        Object.entries(tasks).forEach(([period, taskList]) => {
            taskList.forEach((label, idx) => {
                if (!state.done[`${period}-${idx}`]) {
                    pending.push(`${period.toUpperCase()}: ${label}`);
                }
            });
        });
        return pending;
    }

    // Export state for debugging (optional)
    window.trackerState = {
        getState: () => ({ ...state, tasks: { ...tasks } }),
        resetState: () => {
            if (confirm("Reset all progress?")) {
                state = defaultState();
                saveState();
                renderTasks();
                updateAll();
            }
        }
    };

    // Initialize on DOM ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();

// Liquid Ether style hero background
(function() {
    function initLiquidEther(container, config) {
        if (!container || typeof THREE === "undefined") return null;

        const opts = {
            colors: ["#5227FF", "#FF9FFC", "#B19EEF"],
            mouseForce: 20,
            cursorSize: 100,
            resolution: 0.5,
            autoDemo: true,
            autoSpeed: 0.5,
            autoIntensity: 2.2,
            autoResumeDelay: 3000,
            ...config
        };

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        const c0 = new THREE.Color(opts.colors[0] || "#5227FF");
        const c1 = new THREE.Color(opts.colors[1] || "#FF9FFC");
        const c2 = new THREE.Color(opts.colors[2] || "#B19EEF");

        const uniforms = {
            uTime: { value: 0 },
            uResolution: { value: new THREE.Vector2(1, 1) },
            uMouse: { value: new THREE.Vector2(0.5, 0.5) },
            uMouseTrail: { value: new THREE.Vector2(0.5, 0.5) },
            uColor0: { value: c0 },
            uColor1: { value: c1 },
            uColor2: { value: c2 },
            uCursorSize: { value: opts.cursorSize / 1000 },
            uMouseForce: { value: opts.mouseForce / 20 },
            uAutoIntensity: { value: opts.autoIntensity }
        };

        const material = new THREE.ShaderMaterial({
            transparent: true,
            uniforms,
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                precision highp float;
                varying vec2 vUv;
                uniform float uTime;
                uniform vec2 uResolution;
                uniform vec2 uMouse;
                uniform vec2 uMouseTrail;
                uniform vec3 uColor0;
                uniform vec3 uColor1;
                uniform vec3 uColor2;
                uniform float uCursorSize;
                uniform float uMouseForce;
                uniform float uAutoIntensity;

                float hash(vec2 p) {
                    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
                }

                float noise(vec2 p) {
                    vec2 i = floor(p);
                    vec2 f = fract(p);
                    vec2 u = f * f * (3.0 - 2.0 * f);
                    return mix(
                        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
                        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
                        u.y
                    );
                }

                float fbm(vec2 p) {
                    float value = 0.0;
                    float amp = 0.5;
                    for (int i = 0; i < 5; i++) {
                        value += amp * noise(p);
                        p *= 2.0;
                        amp *= 0.5;
                    }
                    return value;
                }

                void main() {
                    vec2 uv = vUv;
                    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
                    vec2 p = (uv - 0.5) * aspect;

                    vec2 flow = vec2(
                        fbm(p * 2.6 + vec2(uTime * 0.12, -uTime * 0.08)),
                        fbm(p * 2.4 + vec2(-uTime * 0.07, uTime * 0.11))
                    );
                    flow = (flow - 0.5) * 2.0;

                    vec2 m = (uMouse - 0.5) * aspect;
                    vec2 mt = (uMouseTrail - 0.5) * aspect;
                    float d = distance(p, mt);
                    float influence = smoothstep(uCursorSize, 0.0, d) * uMouseForce;

                    vec2 warped = p + flow * 0.42 + (mt - m) * influence * 0.08 * uAutoIntensity;
                    float n1 = fbm(warped * 2.0 + uTime * 0.22);
                    float n2 = fbm((warped + vec2(1.6, -1.2)) * 2.7 - uTime * 0.16);
                    float n3 = fbm((warped + vec2(-2.1, 1.3)) * 1.8 + uTime * 0.2);

                    vec3 col = mix(uColor0, uColor1, smoothstep(0.15, 0.85, n1));
                    col = mix(col, uColor2, smoothstep(0.2, 0.95, n2));
                    col += 0.14 * vec3(n3);

                    float vignette = smoothstep(1.15, 0.22, length(p));
                    float alpha = clamp(0.32 + 0.62 * (n1 * 0.65 + n2 * 0.35), 0.0, 1.0) * vignette;

                    gl_FragColor = vec4(col, alpha);
                }
            `
        });

        const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
        scene.add(quad);

        let rafId = null;
        let running = false;
        let lastTime = performance.now();
        let lastInteract = performance.now();
        let hoverInside = false;
        const autoPoint = new THREE.Vector2(0.5, 0.5);
        const autoTarget = new THREE.Vector2(Math.random(), Math.random());

        function pickAutoTarget() {
            autoTarget.set(Math.random() * 0.8 + 0.1, Math.random() * 0.8 + 0.1);
        }

        function resize() {
            const rect = container.getBoundingClientRect();
            const width = Math.max(1, Math.floor(rect.width));
            const height = Math.max(1, Math.floor(rect.height));
            renderer.setSize(width, height, false);
            uniforms.uResolution.value.set(width * opts.resolution, height * opts.resolution);
        }

        function setMouse(clientX, clientY) {
            const rect = container.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const nx = (clientX - rect.left) / rect.width;
            const ny = (clientY - rect.top) / rect.height;
            uniforms.uMouse.value.set(nx, 1 - ny);
        }

        function onMouseMove(e) {
            const rect = container.getBoundingClientRect();
            hoverInside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
            if (!hoverInside) return;
            lastInteract = performance.now();
            setMouse(e.clientX, e.clientY);
        }

        function onTouchMove(e) {
            if (!e.touches || e.touches.length !== 1) return;
            const t = e.touches[0];
            const rect = container.getBoundingClientRect();
            hoverInside = t.clientX >= rect.left && t.clientX <= rect.right && t.clientY >= rect.top && t.clientY <= rect.bottom;
            if (!hoverInside) return;
            lastInteract = performance.now();
            setMouse(t.clientX, t.clientY);
        }

        function frame(now) {
            if (!running) return;
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            uniforms.uTime.value += dt;

            const idle = now - lastInteract;
            if (opts.autoDemo && idle > opts.autoResumeDelay && !hoverInside) {
                const speed = opts.autoSpeed * 0.22;
                const dir = autoTarget.clone().sub(autoPoint);
                const dist = dir.length();
                if (dist < 0.02) pickAutoTarget();
                else autoPoint.addScaledVector(dir.normalize(), Math.min(dist, speed * dt));
                uniforms.uMouse.value.lerp(autoPoint, 0.08);
            }

            uniforms.uMouseTrail.value.lerp(uniforms.uMouse.value, 0.12);
            renderer.render(scene, camera);
            rafId = requestAnimationFrame(frame);
        }

        function start() {
            if (running) return;
            running = true;
            lastTime = performance.now();
            rafId = requestAnimationFrame(frame);
        }

        function pause() {
            running = false;
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
        }

        function onVisibility() {
            if (document.hidden) pause();
            else start();
        }

        const io = new IntersectionObserver((entries) => {
            const entry = entries[0];
            if (entry.isIntersecting && entry.intersectionRatio > 0 && !document.hidden) start();
            else pause();
        }, { threshold: [0, 0.01, 0.1] });

        const ro = new ResizeObserver(resize);

        resize();
        io.observe(container);
        ro.observe(container);
        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("touchstart", onTouchMove, { passive: true });
        window.addEventListener("touchmove", onTouchMove, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
        start();

        return function destroy() {
            pause();
            io.disconnect();
            ro.disconnect();
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("touchstart", onTouchMove);
            window.removeEventListener("touchmove", onTouchMove);
            document.removeEventListener("visibilitychange", onVisibility);
            material.dispose();
            quad.geometry.dispose();
            renderer.dispose();
            if (renderer.domElement && renderer.domElement.parentNode) {
                renderer.domElement.parentNode.removeChild(renderer.domElement);
            }
        };
    }

    function bootHeroLiquid() {
        const node = document.getElementById("liquid-ether");
        if (!node) return;
        initLiquidEther(node, {
            colors: ["#5227FF", "#FF9FFC", "#B19EEF"],
            mouseForce: 20,
            cursorSize: 100,
            resolution: 0.5,
            autoDemo: true,
            autoSpeed: 0.5,
            autoIntensity: 2.2,
            autoResumeDelay: 3000
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bootHeroLiquid);
    } else {
        bootHeroLiquid();
    }
})();
