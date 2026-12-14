function switchRole(roleId, btn) {
    // Hide all screens and deactivate all tab buttons
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.demo-tabs button').forEach(b => b.classList.remove('active'));

    // Show the selected screen and highlight the clicked button
    document.getElementById(roleId).classList.add('active');
    btn.classList.add('active');

    // Update the user greeting in the header
    const greeting = document.getElementById('user-greeting');
    if (roleId === 'customer') greeting.innerHTML = 'Logged in as: <strong>Student (Dhanice)</strong>';
    if (roleId === 'vendor') greeting.innerHTML = 'Logged in as: <strong>Vendor (Campus Bite)</strong>';
    if (roleId === 'admin') greeting.innerHTML = 'Logged in as: <strong>CHMSU Administrator</strong>';
}