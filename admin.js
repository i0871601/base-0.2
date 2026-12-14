function initApp(isAdmin, groups) {
    if (document.getElementById('groups')) return;
    document.getElementById('materials')?.insertAdjacentHTML(
        'afterend', 
        '<div id="groups"></div>'
    );
}