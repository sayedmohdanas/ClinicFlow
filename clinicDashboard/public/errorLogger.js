window.addEventListener('error', function(e) {
  console.log("GLOBAL_ERROR: ", e.message, e.filename, e.lineno);
  fetch('http://localhost:5001/api/v1/health?error=' + encodeURIComponent(e.message));
});
window.addEventListener('unhandledrejection', function(e) {
  console.log("GLOBAL_PROMISE_ERROR: ", e.reason);
  fetch('http://localhost:5001/api/v1/health?error=' + encodeURIComponent(e.reason));
});
