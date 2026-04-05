const currentScript = document.currentScript;
const componentName = currentScript.dataset.name || 'my-select';

class MySelect extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
  }
  connectedCallback() {
    this.shadowRoot.innerHTML = `
      <div class="my-select-wrapper">
        <label for="mySelect" class="select-label">Выберите вариант:</label>
        <select id="mySelect" class="custom-select">
          <option value="">-- Выберите самую пушистую породу собак --</option>
          <option value="1">Золотистый ретривер</option>
          <option value="2">Аусси</option>
          <option value="3">Немецкий шпиц</option>
          <option value="4">Мальтипу</option>
        </select>
      </div>
    `;
  }
}
