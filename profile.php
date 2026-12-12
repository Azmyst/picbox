<?php include "scripts/auth.php" ?>
<?php
    if (session_status() !== PHP_SESSION_ACTIVE || empty($user) || !isset($_SESSION["logged-in"])) {
        header("Location: index.php");
        exit();
    }

    require_once __DIR__ . "/scripts/database.php";

    $userId  = (int) $_SESSION["user_id"];
    $db      = new DataBase();
    $account = $db->fetchUserAccount($userId);

    if ($account === null) {
        header("Location: index.php");
        exit();
    }

    if (empty($_SESSION["csrf"])) {
        $_SESSION["csrf"] = bin2hex(random_bytes(32));
    }

    $tabs = [
        "account"  => ["Account",  "fa-regular fa-user"],
        "password" => ["Password", "fa-solid fa-lock"],
        "avatar"   => ["Avatar",   "fa-solid fa-palette"],
    ];
    $tab = $_GET["tab"] ?? "account";
    if (!isset($tabs[$tab])) {
        $tab = "account";
    }

    $initials = mb_strtoupper(mb_substr($account["username"], 0, 2, "UTF-8"), "UTF-8");
    $color    = $account["avatar_color"];

    $error   = $_SESSION["error"] ?? "";
    $success = $_SESSION["success"] ?? "";
    unset($_SESSION["error"], $_SESSION["success"]);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Profile</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />
</head>
<body>
    <?php include "navbar.php" ?>

    <div class="main">
        <div class="settings-layout">

            <!-- Left: menu -->
            <aside class="settings-menu">
                <div class="settings-user">
                    <div class="avatar-lg" id="avatar-preview" style="--c: <?= htmlspecialchars($color) ?>;">
                        <?= htmlspecialchars($initials) ?>
                    </div>
                    <strong><?= htmlspecialchars($account["username"]) ?></strong>
                    <span class="settings-email"><?= htmlspecialchars($account["email"]) ?></span>
                </div>

                <nav class="settings-nav">
                    <?php foreach ($tabs as $key => [$label, $icon]): ?>
                        <a class="settings-link<?= $tab === $key ? " is-active" : "" ?>"
                           href="profile.php?tab=<?= $key ?>"
                           <?= $tab === $key ? 'aria-current="page"' : "" ?>>
                            <i class="<?= $icon ?>"></i> <?= $label ?>
                        </a>
                    <?php endforeach; ?>
                    <a class="settings-link" href="gallery.php">
                        <i class="fa-solid fa-images"></i> My gallery
                    </a>
                </nav>
            </aside>

            <!-- Right: panel -->
            <section class="card settings-card">
                <?php if ($error !== ""): ?>
                    <div class="error"><i class="fa-solid fa-circle-exclamation"></i> <?= htmlspecialchars($error) ?></div>
                <?php endif; ?>
                <?php if ($success !== ""): ?>
                    <div class="success"><i class="fa-solid fa-circle-check"></i> <?= htmlspecialchars($success) ?></div>
                <?php endif; ?>

                <?php if ($tab === "account"): ?>
                    <h2>Account</h2>
                    <p class="hint">Change your username and email.</p>
                    <div class="divider"></div>

                    <form method="post" action="scripts/update-profile.php">
                        <input type="hidden" name="csrf" value="<?= htmlspecialchars($_SESSION["csrf"]) ?>">
                        <input type="hidden" name="action" value="account">

                        <div class="field">
                            <label for="username">Username</label>
                            <input id="username" type="text" name="username" maxlength="20"
                                   value="<?= htmlspecialchars($account["username"]) ?>" autocomplete="username">
                        </div>

                        <div class="field">
                            <label for="email">Email</label>
                            <input id="email" type="email" name="email"
                                   value="<?= htmlspecialchars($account["email"]) ?>" autocomplete="email">
                        </div>

                        <button type="submit" class="primary-form-btn">Save changes</button>
                    </form>

                <?php elseif ($tab === "password"): ?>
                    <h2>Password</h2>
                    <p class="hint">Use at least 8 characters.</p>
                    <div class="divider"></div>

                    <form method="post" action="scripts/update-profile.php">
                        <input type="hidden" name="csrf" value="<?= htmlspecialchars($_SESSION["csrf"]) ?>">
                        <input type="hidden" name="action" value="password">

                        <div class="field">
                            <label for="current-password">Current password</label>
                            <input id="current-password" type="password" name="current-password" autocomplete="current-password">
                        </div>

                        <div class="field">
                            <label for="new-password">New password</label>
                            <input id="new-password" type="password" name="new-password" autocomplete="new-password">
                        </div>

                        <div class="field">
                            <label for="confirm-password">Confirm new password</label>
                            <input id="confirm-password" type="password" name="confirm-password" autocomplete="new-password">
                        </div>

                        <button type="submit" class="primary-form-btn">Change password</button>
                    </form>

                <?php else: ?>
                    <h2>Avatar</h2>
                    <p class="hint">Pick the color of your avatar. It shows on the navbar and on your photos.</p>
                    <div class="divider"></div>

                    <form method="post" action="scripts/update-profile.php">
                        <input type="hidden" name="csrf" value="<?= htmlspecialchars($_SESSION["csrf"]) ?>">
                        <input type="hidden" name="action" value="avatar">

                        <div class="swatches" role="radiogroup" aria-label="Avatar color">
                            <?php foreach (DataBase::AVATAR_COLORS as $c): ?>
                                <label class="swatch" title="<?= htmlspecialchars($c) ?>">
                                    <input type="radio" name="avatar_color" value="<?= htmlspecialchars($c) ?>"
                                           <?= strcasecmp($c, $color) === 0 ? "checked" : "" ?>>
                                    <span style="--c: <?= htmlspecialchars($c) ?>;"></span>
                                </label>
                            <?php endforeach; ?>
                        </div>

                        <button type="submit" class="primary-form-btn">Save color</button>
                    </form>
                <?php endif; ?>
            </section>
        </div>
    </div>

    <?php include "footer.php" ?>

    <script>
        // Live preview of the avatar color
        const preview = document.getElementById("avatar-preview");
        document.querySelectorAll(".swatch input").forEach((radio) => {
            radio.addEventListener("change", () => {
                preview.style.setProperty("--c", radio.value);
            });
        });
    </script>
    <script src="check-session.js" defer></script>
</body>
</html>