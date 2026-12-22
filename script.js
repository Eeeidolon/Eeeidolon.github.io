// Datu picker: the skill text matches what the game tells players.
const skills = {
  olive: ['Rally Command', 'The Datu and two nearby allies block more often for six seconds.'],
  indigo: ['Measured Counter', 'The Datu and up to four nearby allies answer their next block or dodge with a more accurate attack.'],
  rust: ['Breaking Arc', 'One heavy sweep. A clean hit breaks the enemy’s combo, but the Datu needs time to recover.']
};
const show = value => {
  document.getElementById('skill-name').textContent = skills[value][0];
  document.getElementById('skill-text').textContent = skills[value][1];
};
document.querySelectorAll('input[name=datu]').forEach(input => {
  if (input.checked) show(input.value); // browsers may restore an earlier choice
  input.addEventListener('change', () => show(input.value));
});

// Salinlahi viewer: island, village, people.
const viewer = document.querySelector('.viewer');
viewer.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
  viewer.dataset.view = button.dataset.to;
  viewer.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  viewer.querySelectorAll('img').forEach(img => img.setAttribute('aria-hidden', img.dataset.frame !== button.dataset.to));
}));
