document.addEventListener("DOMContentLoaded", function() {
    const text = "Welcome to Horizon Heaven!!";  // Text you want to type
    let index = 0;
    
    function typeEffect() {
        const headingElement = document.querySelector(".lookbook-heading");
        
        if (index < text.length) {
            headingElement.innerHTML += text.charAt(index); // Add one letter at a time
            index++;
            setTimeout(typeEffect, 150); // Typing speed (adjustable)
        } else {
            // After completing the text
            setTimeout(() => {
                headingElement.innerHTML = ""; // Clear the text
                index = 0; // Reset index
                typeEffect(); // Restart the typing effect
            }, 2000); // Delay before restarting the typing effect
        }
    }

    typeEffect(); // Start the typing effect initially
});
// JavaScript to toggle the menu on small screens
// function toggleMenu() {
//     const menuItems = document.querySelector('.navbar .menu-items');
//     menuItems.classList.toggle('active');  // Toggle the visibility of the navbar items
// }



// document.addEventListener("DOMContentLoaded", function () {
//     const checkBtn = document.getElementById("check");
//     const navBar = document.querySelector(".navbar");

//     checkBtn.addEventListener("change", function () {
//         if (checkBtn.checked) {
//             navBar.classList.add("show");
//         } else {
//             navBar.classList.remove("show");
//         }
//     });
// });




