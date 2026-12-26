document.addEventListener("DOMContentLoaded", () => {
    // MOBILE NAVIGATION
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("open");

            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Open navigation"
            );
        });

        navLinks.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.setAttribute("aria-label", "Open navigation");
            });
        });

        document.addEventListener("click", (event) => {
            if (
                !navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                navLinks.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    // CURRENT YEAR
    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // SCROLL REVEAL
    const revealElements = document.querySelectorAll(".reveal");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach((element) => {
            element.classList.add("visible");
        });
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });
    }

    // ANIMATED COUNTERS
    const counters = document.querySelectorAll("[data-count]");

    const animateCounter = (element) => {
        const target = Number(element.dataset.count);

        if (!Number.isFinite(target)) return;

        const duration = 900;
        const startTime = performance.now();

        const updateCounter = (currentTime) => {
            const progress = Math.min(
                (currentTime - startTime) / duration,
                1
            );

            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);

            element.textContent = String(current).padStart(2, "0");

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };

        requestAnimationFrame(updateCounter);
    };

    if ("IntersectionObserver" in window) {
        const counterObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.5 }
        );

        counters.forEach((counter) => {
            counterObserver.observe(counter);
        });
    } else {
        counters.forEach(animateCounter);
    }

    // ACTIVE NAVIGATION
    const sections = document.querySelectorAll("main section[id]");
    const navItems = document.querySelectorAll(".nav-links a");

    if ("IntersectionObserver" in window && sections.length) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const activeId = entry.target.id;

                        navItems.forEach((link) => {
                            const isActive =
                                link.getAttribute("href") === `#${activeId}`;

                            link.classList.toggle("active", isActive);
                        });
                    }
                });
            },
            {
                rootMargin: "-35% 0px -55% 0px"
            }
        );

        sections.forEach((section) => {
            sectionObserver.observe(section);
        });
    }

    // FAQ ACCORDION: KEEP ONLY ONE OPEN
    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach((item) => {
        item.addEventListener("toggle", () => {
            if (!item.open) return;

            faqItems.forEach((otherItem) => {
                if (otherItem !== item) {
                    otherItem.open = false;
                }
            });
        });
    });

    // PAGE SCROLL PROGRESS
    const pageProgress = document.getElementById("pageProgress");

    const updatePageProgress = () => {
        if (!pageProgress) return;

        const scrollableHeight =
            document.documentElement.scrollHeight - window.innerHeight;

        const progress =
            scrollableHeight > 0
                ? (window.scrollY / scrollableHeight) * 100
                : 0;

        pageProgress.style.width = `${progress}%`;
    };

    window.addEventListener("scroll", updatePageProgress, {
        passive: true
    });

    updatePageProgress();

    // CONTACT FORM
    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");

    if (contactForm && formStatus) {
        contactForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const submitButton = contactForm.querySelector(
                "button[type='submit']"
            );

            const formData = new FormData(contactForm);

            const name = String(formData.get("name") || "").trim();
            const email = String(formData.get("email") || "").trim();
            const subject = String(formData.get("subject") || "").trim();
            const message = String(formData.get("message") || "").trim();

            if (name.length < 2 || name.length > 80) {
                showFormMessage(
                    "Name must be between 2 and 80 characters.",
                    "error"
                );
                return;
            }

            if (
                email.length > 254 ||
                !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
            ) {
                showFormMessage("Please enter a valid email address.", "error");
                return;
            }

            if (subject.length < 3 || subject.length > 120) {
                showFormMessage(
                    "Subject must be between 3 and 120 characters.",
                    "error"
                );
                return;
            }

            if (message.length < 10 || message.length > 3000) {
                showFormMessage(
                    "Message must be between 10 and 3,000 characters.",
                    "error"
                );
                return;
            }

            const originalButtonContent = submitButton
                ? submitButton.innerHTML
                : "";

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.innerHTML = "SENDING...";
            }

            showFormMessage("Sending your message...", "");

            try {
                const response = await fetch("/api/contact", {
                    method: "POST",
                    body: formData
                });

                const result = await response.json();

                if (!response.ok || !result.ok) {
                    throw new Error(
                        result.message || "Unable to send your message."
                    );
                }

                showFormMessage(
                    result.message || "Your message was sent successfully.",
                    "success"
                );

                contactForm.reset();
            } catch (error) {
                showFormMessage(
                    error.message ||
                    "Something went wrong. Please try again.",
                    "error"
                );
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.innerHTML = originalButtonContent;
                }
            }
        });
    }

    function showFormMessage(message, type) {
        if (!formStatus) return;

        formStatus.textContent = message;
        formStatus.className = "form-status";

        if (type) {
            formStatus.classList.add(type);
        }
    }
});