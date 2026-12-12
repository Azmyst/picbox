<?php include "scripts/auth.php" ?>
<?php
    if (session_status() == PHP_SESSION_ACTIVE && !empty($user) && isset($_SESSION["logged-in"])) {
        header("Location: index.php");
        exit();
    }
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login</title>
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
        <div class="center">
            <div class="card">
            <h1>Welcome back</h1>
            <?php if(isset($_SESSION["error"])) :?>
                <p class="error"><i class="fa-solid fa-triangle-exclamation"></i><?= $_SESSION["error"] ?></p>
                <?php unset($_SESSION["error"]);?>
            <?php endif; ?>
            <form action="scripts/login-user.php" method="post" data-loading-text="Loggin in..." class="submit-form">
                <input type="text" name="username" placeholder="Username">
                <input type="password" name="password" placeholder="Password">
                <button class="primary-form-btn">Login</button>
            </form>
            <div class="divider"></div>
            <span>Don't have an account ? <a href="sign-up.php">Sign up</a></span>
        </div>
        </div>
    </div>

    <?php include "loading.php" ?>
        
    <?php include "footer.php" ?>
</body>
</html>
