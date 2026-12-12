<?php include "scripts/auth.php" ?>
<?php
    if (session_status() !== PHP_SESSION_ACTIVE || empty($user) || !isset($_SESSION["logged-in"])) {
        header("Location: index.php");
        exit();
    }
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Browse</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />
</head>
<body>
    <?php include "navbar.php" ?>

    <div class="main">
        <div class="gallery-header">
            <div class="gallery-top-bar">
                <h1>All</h1>
            </div>
        </div>

        <div id="gallery" class="pin-grid" data-mode="browse">
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-tall"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-short"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-medium"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-tall"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-short"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-medium"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-short"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
            <article class="pin-card ghost-card" aria-hidden="true">
                <div class="ghost-media ghost-tall"></div>
                <div class="pin-meta">
                    <span class="ghost-line"></span>
                </div>
            </article>
        </div>
    </div>

    <?php include "footer.php" ?>
    <script src="gallery.js"></script>
</body>
</html>