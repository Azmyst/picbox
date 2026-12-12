<?php include "scripts/auth.php" ?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />
</head>
<body>
    <?php if ($flash = getFlash()): ?>
        <div class="flash-msg" role="alert">
            <span class="icon"><i class="fa-solid fa-exclamation"></i></span>
            <span><?= htmlspecialchars($flash) ?></span>
        </div>
    <?php endif; ?>

    <?php include "navbar.php" ?>

    <div class="main">
        <div class="home">

            <?php if (isset($_SESSION["logged-in"])): ?>

                <section class="hero">
                    <h1>Welcome back, <span><?= htmlspecialchars($_SESSION["username"]) ?></span></h1>
                    <p class="subtitle">What are your plans for today?</p>
                    <div class="hero-actions">
                        <a class="hero-btn primary" href="gallery.php"><i class="fa-solid fa-plus"></i> Add a picture</a>
                        <a class="hero-btn ghost" href="browse.php"><i class="fa-solid fa-border-all"></i> Browse photos</a>
                    </div>
                </section>

                <section class="feature-grid">
                    <a class="feature-card is-link" href="gallery.php">
                        <i class="fa-regular fa-images"></i>
                        <h3>My gallery</h3>
                        <p>See everything you've uploaded and add something new.</p>
                    </a>
                    <a class="feature-card is-link" href="browse.php">
                        <i class="fa-solid fa-star"></i>
                        <h3>Browse</h3>
                        <p>Discover photos from others and star your favorites.</p>
                    </a>
                    <a class="feature-card is-link" href="profile.php">
                        <i class="fa-regular fa-user"></i>
                        <h3>Profile</h3>
                        <p>Change your username, password and avatar color.</p>
                    </a>
                </section>

            <?php else: ?>

                <section class="hero">
                    <h1>Share your pictures on Pic<span>Box</span></h1>
                    <p class="subtitle">Upload photos, discover other people's, and star the ones you love.</p>
                    <div class="hero-actions">
                        <a class="hero-btn primary" href="sign-up.php">Get Started</a>
                        <a class="hero-btn ghost" href="login.php">Login</a>
                    </div>
                </section>

                <section class="feature-grid">
                    <div class="feature-card">
                        <i class="fa-solid fa-cloud-arrow-up"></i>
                        <h3>Upload</h3>
                        <p>Add photos o your own gallery in one click</p>
                    </div>
                    <div class="feature-card">
                        <i class="fa-solid fa-border-all"></i>
                        <h3>Discover</h3>
                        <p>Browse a feed of photos from everyone</p>
                    </div>
                    <div class="feature-card">
                        <i class="fa-solid fa-star"></i>
                        <h3>Star</h3>
                        <p>Show appreciation by starring photos and watch your own count grow</p>
                    </div>
                </section>

            <?php endif; ?>

        </div>
    </div>

    <?php include "footer.php" ?>
    <script src="check-session.js" defer></script>
</body>
</html>