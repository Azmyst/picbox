(function () {
    const endpointUrl = new URL("scripts/check-session.php", window.location.href).toString();
    const indexUrl = new URL("index.php", window.location.href).toString();

    async function verifyActiveSession() {
        try {
            const response = await fetch(endpointUrl, {
                method: "GET",
                cache: "no-store",
                credentials: "same-origin",
            });

            if (!response.ok) {
                return;
            }

            const data = await response.json();

            if (data && data.removed === true) {
                window.location.href = indexUrl;
            }
        } catch (err) {
            // Keep page rendering fast and resilient on transient network errors
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", verifyActiveSession, { once: true });
    } else {
        verifyActiveSession();
    }
})();