document.getElementById('feedbackForm').addEventListener('submit', function (e) {
    e.preventDefault(); // Prevent form from reloading the page

    const messageDiv = document.getElementById('message');
    const imageInput = document.getElementById('image');
    const thoughtsInput = document.getElementById('thoughts');

    // Basic validation
    if (imageInput.files.length > 0 && thoughtsInput.value.trim() !== '') {
        messageDiv.textContent = 'Thank you for your feedback!';
        messageDiv.style.color = 'green';

        // Clear the form inputs
        imageInput.value = '';
        thoughtsInput.value = '';
    } else {
        messageDiv.textContent = 'Please fill out all fields.';
        messageDiv.style.color = 'red';
    }
});
