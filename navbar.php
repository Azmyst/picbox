<div class="nav-container">
    <div class="nav">
        <a href="index.php" class="logo">
            <i class="fa-solid fa-cube"></i>
            <div>Pic<span>Box</span></div>
        </a>

        <div class="links" id="nav-links">
            <a class="link" href="index.php"><i class="fa-regular fa-house"></i>Home</a>
            <?php if (isset($_SESSION["logged-in"])) : ?>
                <a class="link" href="gallery.php"><i class="fa-regular fa-images"></i>My Gallery</a>
                <a class="link" href="browse.php"><i class="fa-solid fa-border-all"></i>Browse</a>
            <?php endif; ?>
            <a class="link"
            href="https://mail.google.com/mail/?view=cm&fs=1&to=<?= urlencode('azmyst.01@gmail.com') ?>"
            target="_blank"
            rel="noopener noreferrer">
                <i class="fa-regular fa-envelope"></i>Contact us
            </a>
            <div class="indicator"></div>

            <?php if (!isset($_SESSION["logged-in"])) : ?>
                <div class="mobile-auth">
                    <a href="login.php"><button type="button" class="login-btn">Login</button></a>
                    <a href="sign-up.php"><button type="button" class="signup-btn">Get Started</button></a>
                </div>
            <?php endif; ?>
        </div>

        <div class="actions">
            <div class="nav-divider"></div>
            <?php if (!isset($_SESSION["logged-in"])) : ?>
                <a class="auth-link" href="login.php"><button type="button" class="login-btn">Login</button></a>
                <a class="auth-link" href="sign-up.php"><button type="button" class="signup-btn">Get Started</button></a>
            <?php else : ?>
                <div class="profile-container" tabindex="0">
                    <div class="profile" style="--avatar-color: <?= htmlspecialchars($_SESSION['avatar_color']) ?>;">
                        <span class="initials"><?= htmlspecialchars($_SESSION["initials"]) ?></span>
                    </div>
                    <i class="fa-solid fa-caret-down caret"></i>
                </div>
            <?php endif; ?>
            <button type="button" class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode" title="Toggle theme">
                <i class="fa-solid fa-moon" id="theme-icon"></i>
            </button>
            <button type="button" class="nav-toggle" id="nav-toggle"
                    aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">
                <span></span><span></span><span></span>
            </button>
        </div>
    </div>

    <?php if (isset($_SESSION["logged-in"])) : ?>
        <ul class="submenu">
            <li><a href="profile.php">My Profile</a></li>
            <li><a href="sign-up.php">New Account</a></li>
            <li><a href="scripts/logout.php" class="logout"><i class="fa fa-sign-out" aria-hidden="true"></i>Logout</a></li>
        </ul>
    <?php endif; ?>
</div>

<script src="navbar.js"></script>