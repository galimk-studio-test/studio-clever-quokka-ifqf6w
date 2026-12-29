import './styles.css';

const app = document.querySelector('#app');
const panels = {};

for (const state of ['loading', 'empty', 'error', 'stale', 'data']) {
    const panel = document.createElement('section');
    panel.className = 'state-panel';
    panel.setAttribute('aria-live', state === 'data' ? 'off' : 'polite');
    panel.dataset.state = state;
    panels[state] = panel;
    app.append(panel);
}

const heading = document.createElement('h1');
heading.textContent = 'Studio One';
panels.data.append(heading);

const skeleton = document.createElement('div');
skeleton.className = 'skeleton';
skeleton.setAttribute('aria-label', 'Loading');
panels.loading.append(skeleton);

const emptyText = document.createElement('p');
emptyText.textContent = 'Nothing to show yet.';
const showHeadingButton = document.createElement('button');
showHeadingButton.type = 'button';
showHeadingButton.className = 'primary-action';
showHeadingButton.textContent = 'Show heading';
showHeadingButton.addEventListener('click', () => showState('data'));
panels.empty.append(emptyText, showHeadingButton);

const errorText = document.createElement('p');
errorText.textContent = 'This widget could not be displayed.';
panels.error.append(errorText);

const staleText = document.createElement('p');
staleText.textContent = 'Showing saved content.';
panels.stale.append(staleText);

function showState(state) {
    for (const [name, panel] of Object.entries(panels)) {
        panel.classList.toggle('is-visible', name === state);
    }
}

function applyTheme() {
    const blue = getComputedStyle(document.documentElement).getPropertyValue('--brand-blue').trim();
    heading.style.color = blue;
}

showState('loading');
showState('data');
applyTheme();

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener?.('change', applyTheme);
const themeObserver = new MutationObserver(applyTheme);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

let currentInstrumentKey = '';
function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                const id = context && typeof context === 'object' ? context.id : null;
                const ticker = id && typeof id.ticker === 'string' ? id.ticker : '';
                const isin = id && typeof id.ISIN === 'string' ? id.ISIN : '';
                const incomingKey = ticker || isin;
                if (!incomingKey || incomingKey === currentInstrumentKey) return;
                currentInstrumentKey = incomingKey;
            } catch {
                // Keep this static heading usable if an incoming context is malformed.
            }
        });
    } catch {
        // FDC3 can be unavailable while previewing or running standalone.
    }
}

initFdc3();
