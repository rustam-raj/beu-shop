document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // index.html ke college filter dropdown ko fill karo
  const collegeSelect = document.getElementById('collegeFilter');
  if (typeof beuColleges !== 'undefined' && collegeSelect) {
    beuColleges.forEach((col) => {
      const opt = document.createElement('option');
      opt.value = col;
      opt.textContent = col;
      collegeSelect.appendChild(opt);
    });
  }
});