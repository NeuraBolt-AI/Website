/* NeuraBolt cookie consent and Meta Pixel.
   The Meta Pixel (id 1938555013982213) is only loaded after the visitor
   clicks "Accept". Nothing is sent to Meta before that. The choice is kept
   in localStorage under "nb_consent" ("granted" or "denied"). */
(function () {
    var PIXEL_ID = '1938555013982213';
    var KEY = 'nb_consent';

    function getChoice() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function setChoice(v) {
        try { localStorage.setItem(KEY, v); } catch (e) {}
    }

    function loadPixel() {
        if (window.fbq) return;
        /* Meta Pixel Code */
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', PIXEL_ID);
        fbq('track', 'PageView');
        /* End Meta Pixel Code */
    }

    function clearMetaCookies() {
        var host = location.hostname.replace(/^www\./, '');
        ['_fbp', '_fbc'].forEach(function (name) {
            ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
                document.cookie = name + '=; Max-Age=0; path=/' + d;
            });
        });
    }

    var css =
        '#nb-consent{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;' +
        'width:calc(100% - 32px);max-width:900px;display:flex;align-items:center;gap:20px;background:#0e1b33;color:#fff;' +
        'border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:14px 16px 14px 22px;' +
        'box-shadow:0 12px 40px rgba(0,0,0,0.45);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;' +
        'font-size:14px;line-height:1.5;}' +
        '#nb-consent p{margin:0;flex:1;color:rgba(255,255,255,0.78);}' +
        '#nb-consent a{color:#4a90ff;}' +
        '#nb-consent .nb-row{display:flex;gap:10px;flex-shrink:0;}' +
        '#nb-consent button{font:inherit;font-weight:600;border-radius:999px;padding:9px 20px;cursor:pointer;border:1px solid rgba(255,255,255,0.18);}' +
        '#nb-consent .nb-reject{background:transparent;color:#fff;}' +
        '#nb-consent .nb-accept{background:linear-gradient(120deg,#4a90ff,#bd61ff);color:#fff;border-color:transparent;}' +
        '#nb-consent button:focus-visible{outline:2px solid #4a90ff;outline-offset:2px;}' +
        '@media(max-width:720px){#nb-consent{flex-direction:column;align-items:stretch;gap:12px;padding:16px 18px;}#nb-consent .nb-row{justify-content:flex-end;}}';

    function showBanner() {
        if (document.getElementById('nb-consent')) return;
        if (!document.getElementById('nb-consent-css')) {
            var st = document.createElement('style');
            st.id = 'nb-consent-css';
            st.textContent = css;
            document.head.appendChild(st);
        }
        var box = document.createElement('div');
        box.id = 'nb-consent';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-label', 'Cookie choice');
        box.innerHTML =
            '<p>We would like to use ads tracking cookies to measure our ads and show them to people who might find NeuraBolt useful. ' +
            'It only runs on this website, never in our extensions. See our <a href="/privacy#overview">privacy policy</a>.</p>' +
            '<div class="nb-row"><button type="button" class="nb-reject">Reject</button>' +
            '<button type="button" class="nb-accept">Accept</button></div>';
        document.body.appendChild(box);
        box.querySelector('.nb-accept').addEventListener('click', function () {
            setChoice('granted');
            box.remove();
            loadPixel();
        });
        box.querySelector('.nb-reject').addEventListener('click', function () {
            var wasGranted = getChoice() === 'granted';
            setChoice('denied');
            box.remove();
            if (wasGranted) {
                if (window.fbq) fbq('consent', 'revoke');
                clearMetaCookies();
            }
        });
    }

    /* Stripe checkout: Stripe's page cannot run the pixel, so for visitors who
       accepted cookies we pass Meta's browser ids (_fbp, and _fbc when they came
       from an ad) to Stripe as client_reference_id. Our Stripe webhook then reports
       the purchase to Meta (Conversions API). Without consent nothing is added. */
    function cookie(name) {
        var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
        return m ? decodeURIComponent(m[1]) : null;
    }
    function metaRef() {
        var fbp = (cookie('_fbp') || '').split('.');
        if (fbp.length !== 4 || !/^\d+$/.test(fbp[2]) || !/^\d+$/.test(fbp[3])) return null;
        var ref = 'nbw_' + fbp[2] + '_' + fbp[3];
        var fbc = cookie('_fbc');
        if (fbc) {
            var p = fbc.split('.');
            var clid = p.slice(3).join('.');
            var extra = '_' + p[2] + '_' + clid;
            if (p.length >= 4 && /^\d+$/.test(p[2]) && /^[A-Za-z0-9_-]+$/.test(clid) &&
                ref.length + extra.length <= 200) ref += extra;
        }
        return ref;
    }
    document.addEventListener('click', function (ev) {
        var a = ev.target.closest && ev.target.closest('a[href^="https://buy.stripe.com/"]');
        if (!a) return;
        var url = new URL(a.href);
        url.searchParams.delete('client_reference_id');
        if (getChoice() === 'granted') {
            var ref = metaRef();
            if (ref) url.searchParams.set('client_reference_id', ref);
            if (window.fbq) fbq('track', 'InitiateCheckout', { value: 0.99, currency: 'GBP' });
        }
        a.href = url.toString();
    }, true);

    /* Footer "Cookie settings" links call this to change the choice. */
    window.nbCookieSettings = function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        showBanner();
    };

    var choice = getChoice();
    if (choice === 'granted') {
        loadPixel();
    } else if (choice !== 'denied') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', showBanner);
        } else {
            showBanner();
        }
    }
})();
