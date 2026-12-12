<?php include "scripts/auth.php" ?>
<?php
    if (session_status() !== PHP_SESSION_ACTIVE || empty($user) || !isset($_SESSION["logged-in"])) {
        header("Location: index.php");
        exit();
    }

    require_once __DIR__ . "/scripts/PhotoStorage.php";
    require_once __DIR__ . "/scripts/database.php";

    $userId  = (int) $_SESSION["user_id"];
    $storage = new PhotoStorage(__DIR__ . "/uploads/", "uploads/", 10 * 1024 * 1024);
    $message = "";

    if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_FILES["photo"])) {
        try {
            $fileName = $storage->upload($_FILES["photo"]);
            $url      = "uploads/" . rawurlencode($fileName);
            $db       = new DataBase();

            if ($db->savePhoto($userId, $fileName, $url)) {
                header("Location: gallery.php?uploaded=1");
                exit();
            } else {
                $message = "Failed to save photo record.";
            }
        } catch (RuntimeException $e) {
            $message = $e->getMessage();
        }
    }

    if (isset($_GET["uploaded"])) {
        $message = "Photo uploaded.";
    }
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gallery</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />
</head>
<body> 
    <?php include "navbar.php" ?>
    
    <div class="main">
        <div class="gallery-header">
            <div class="gallery-top-bar">
                <h1><?= htmlspecialchars($_SESSION["username"]) ?>'s gallery</h1>

                <form id="upload-form" class="pill-upload" method="post" enctype="multipart/form-data">
                    <label for="photo-input" class="add-photo-btn">
                        <i class="fa-solid fa-plus"></i> Add picture
                    </label>
                    <input id="photo-input" class="file-input-hidden" type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/gif">
                </form>
            </div>
        </div>

        <div id="gallery" class="pin-grid" data-mode="mine">   
            <?php if ($message !== ""): ?>
                <p class="subtitle"><?= htmlspecialchars($message) ?></p>
            <?php endif; ?>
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
    <script src="check-session.js" defer></script>
</body>
</html>