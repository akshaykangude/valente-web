# Valente website

One-page product site for the Valente robot arms, Valente 5 and Valente 12. Plain HTML, CSS and JavaScript, with no build step.

- `index.html`: the page and its styles
- `main.js`: software screens, specification table, bus diagram and repeatability chart, PLC signal demo
- `viewer.js`: live 3D view (model switch, joint sliders, dimensions)
- `demos.js`: live demos of collision detection, compliance and path planning
- `tools.js`: end effectors on the live arm
- `models/`: outer surfaces of both arms, simplified for the browser
- `models/hand.js`: hand for the collision demo, made from the WebXR Input Profiles generic hand (MIT licence)
- `vendor/`: three.js (MIT licence)
- `img/`: renderings, app screenshots and logo
- `fonts/`: Archivo and JetBrains Mono (SIL Open Font License)

## View it

Open `index.html` in a browser, or run `python -m http.server` in this folder and open http://localhost:8000.

## Before launch

- Add contact details in the `#contact` section of `index.html`
