const profile = { name: "", team: "" };
const rules = { name: [{ min: 2, message: "姓名至少两个字" }] };
let feedback = "";

const form = document.querySelector("#profile");
async function submitForm(formEl) {
  await formEl.validate((valid, fields) => {
    feedback = valid ? formEl.model.name + "，校验通过" :
      Object.values(fields).flat().map(error => error.message).join("、");
  });
}
document.querySelector("#submit-profile").onclick = () => submitForm(form);
form.addEventListener("reset", () => {
  feedback = "";
});
