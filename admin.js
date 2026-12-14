function initApp(isAdmin, groups) {
    if (document.getElementById('groups')) return;
    document.getElementById('materials')?.insertAdjacentHTML(
        'beforebegin', 
        '<div id="groups"></div>'
    );
}