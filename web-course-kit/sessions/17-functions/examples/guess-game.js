// لعبة خمّن الرقم — اربطها بصفحة HTML أو انسخها في Console
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function playGuessGame() {
  const secret = randomBetween(1, 20);
  let tries = 0;

  while (true) {
    const input = prompt("خمّن رقمًا بين 1 و 20:");
    if (input === null) {
      alert(`انتهت اللعبة. الرقم كان ${secret}`);
      return;
    }
    const guess = Number(input);
    tries++;

    if (isNaN(guess)) {
      alert("اكتب رقمًا من فضلك");
    } else if (guess > secret) {
      alert("أصغر ⬇");
    } else if (guess < secret) {
      alert("أكبر ⬆");
    } else {
      alert(`أحسنت! 🎉 الرقم ${secret} بعد ${tries} محاولات`);
      return;
    }
  }
}

playGuessGame();
