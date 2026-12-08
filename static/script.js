
document.addEventListener("DOMContentLoaded", () => {

    // MOBILE NAVIGATION
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });

        document.addEventListener("click", event => {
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

    // REDUCED MOTION
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // SCROLL REVEAL
    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window && !reducedMotion) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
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

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach(element => {
            element.classList.add("visible");
        });
    }

    // ANIMATED STATISTICS
    const statNumbers = document.querySelectorAll("[data-count]");

    function animateCounter(element) {
        const target = Number(element.dataset.count);

        if (!Number.isFinite(target)) return;

        if (reducedMotion) {
            element.textContent = String(target).padStart(2, "0");
            return;
        }

        const duration = 1100;
        const startTime = performance.now();

        function updateCounter(currentTime) {
            const progress = Math.min(
                (currentTime - startTime) / duration,
                1
            );

            const easedProgress = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.floor(target * easedProgress);

            element.textContent = String(currentValue).padStart(2, "0");

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = String(target).padStart(2, "0");
            }
        }

        requestAnimationFrame(updateCounter);
    }

    if ("IntersectionObserver" in window && !reducedMotion) {
        const statsObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.5 }
        );

        statNumbers.forEach(number => {
            statsObserver.observe(number);
        });
    } else {
        statNumbers.forEach(animateCounter);
    }

    // ACTIVE NAVIGATION LINK
    const sections = document.querySelectorAll("main section[id]");
    const sectionLinks = document.querySelectorAll(".nav-links a");

    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        sectionLinks.forEach(link => {
                            link.classList.toggle(
                                "active",
                                link.getAttribute("href") === `#${entry.target.id}`
                            );
                        });
                    }
                });
            },
            {
                rootMargin: "-30% 0px -60% 0px"
            }
        );

        sections.forEach(section => {
            sectionObserver.observe(section);
        });
    }

    // FAQ ACCORDION
    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(item => {
        item.addEventListener("toggle", () => {
            if (item.open) {
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.open = false;
                    }
                });
            }
        });
    });

    // CONTACT FORM
    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");

    if (contactForm && formStatus) {
        const submitButton = contactForm.querySelector(
            "button[type='submit']"
        );

        contactForm.addEventListener("submit", async event => {
            event.preventDefault();

            if (!contactForm.reportValidity()) return;

            const formData = new FormData(contactForm);

            ["name", "email", "subject", "message", "website"].forEach(field => {
                const value = formData.get(field);

                if (typeof value === "string") {
                    formData.set(field, value.trim());
                }
            });

            formStatus.textContent = "";
            formStatus.className = "form-status";

            submitButton.disabled = true;
            submitButton.textContent = "Sending...";

            try {
                const response = await fetch("/api/contact", {
                    method: "POST",
                    body: formData
                });

                const contentType = response.headers.get("content-type") || "";

                let result = {};

                if (contentType.includes("application/json")) {
                    result = await response.json();
                } else {
                    const message = await response.text();
                    result.message = message;
                }

                if (!response.ok) {
                    throw new Error(
                        result.message ||
                        result.detail ||
                        "Unable to send your message."
                    );
                }

                formStatus.textContent =
                    result.message || "Your message was sent successfully!";

                formStatus.classList.add("success");
                contactForm.reset();

            } catch (error) {
                formStatus.textContent =
                    error.message || "Something went wrong. Please try again.";

                formStatus.classList.add("error");

            } finally {
                submitButton.disabled = false;
                submitButton.innerHTML = "Send Message ↗";
            }
        });
    }

});
