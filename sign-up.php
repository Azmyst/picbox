<?php include "scripts/auth.php" ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Register</title>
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
                <h1>Create a new user</h1>
                    <?php if(isset($_SESSION["error"])) :?>
                    <p class="error"><i class="fa-solid fa-triangle-exclamation"></i><?= $_SESSION["error"] ?></p>
                    <?php unset($_SESSION["error"]);?>
                <?php endif; ?>

                <?php if(isset($_SESSION["success"])) :?>
                    <p class="success"><i class="fa-solid fa-check"></i><?= $_SESSION["success"] ?></p>
                    <?php unset($_SESSION["success"]);?>
                <?php endif; ?>


                <form action="scripts/register-user.php" method="post" data-loading-text="Creating user...">
                    <input type="text" name="username" placeholder="Username">
                    <input type="email" name="email" placeholder="Email">
                    <input type="password" name="password" placeholder="Password">
                    <input type="password" name="confirm-password" placeholder="Confirm Password">
                    <button type="submit" class="primary-form-btn">Sign up</button>
                </form>
                <div class="divider"></div>
                <span>Already have an account ? <a href="login.php">Login</a></span>
            </div>
        </div>
    </div>

    <?php include "loading.php" ?>

    <?php include "footer.php" ?>
</body>
</html>
