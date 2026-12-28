let step = 1;

document.querySelector("#next").onclick = () => {
  step = (step + 1) % 4;
};
