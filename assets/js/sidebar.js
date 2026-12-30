/* Shared sidebar / navbar — single source for all pages.

   Each page ships an empty <section id="header"></section> and
   <body data-nav="about | memories | art | music">, then loads this script
   *before* jquery/main.js so the HTML5UP chrome sees a populated sidebar.

   Edit the markup here once; every page picks it up. */
(function () {
	var host = document.getElementById('header');
	if (!host) { return; }

	var LAST_UPDATED = '28 December 2026';

	var nav = document.body.getAttribute('data-nav') || '';
	// on the home page "Home" scrolls to the top; elsewhere it goes to the
	// site root, so the address bar shows "/" rather than "/index.html#Intro"
	var homeHref = nav === 'about' ? '#Intro' : './';
	function active(name) { return nav === name ? ' class="active"' : ''; }

	host.innerHTML = [
		'<header>',
			'<span class="image avatar"><img src="images/profile.jpeg" alt="" /></span>',
			'<h1 id="logo">Santiago Góngora</h1>',
			'<p>Computer Science PhD student</p>',
		'</header>',
		'<nav id="nav">',
			'<ul>',
				'<li><a href="' + homeHref + '"' + active('about') + '>Home</a></li>',
				'<li><a href="memories.html"' + active('memories') + '>Memories</a></li>',
				'<li><a href="art.html"' + active('art') + '>Art that shaped me</a></li>',
				'<li><a href="music.html"' + active('music') + '>Music</a></li>',
				'<li><a href="emberlyf.html">Emberlyf</a></li>',
			'</ul>',
		'</nav>',
		'<footer>',
			'<ul class="icons">',
				'<li><a href="https://scholar.google.com/citations?user=p1lKpmYAAAAJ" class="ai ai-google-scholar ai-lg" aria-label="Google Scholar"><span class="label"></span></a></li>',
				'<li><a href="https://github.com/sgongora27" class="icon brands fa-github fa-sm" aria-label="GitHub"><span class="label"></span></a></li>',
				'<li><a href="https://www.researchgate.net/profile/Santiago-Gongora" class="ai ai-researchgate ai-lg" aria-label="ResearchGate"><span class="label"></span></a></li>',
				'<li><a href="docs/resumee.pdf" download class="ai ai-cv ai-lg" aria-label="CV (PDF)"><span class="label"></span></a></li>',
				'<li><a href="mailto:sgongora@fing.edu.uy" class="icon solid fa-envelope fa-sm" aria-label="Email"><span class="label"></span></a></li>',
			'</ul>',
			'<h6><i>Last updated: ' + LAST_UPDATED + '</i></h6>',
		'</footer>'
	].join('');

	// --- Portrait: spins while hovered, alternating direction each hover:
	//     anticlockwise first, then clockwise, and so on (see site.css)
	var avatar = host.querySelector('.avatar');
	var photo = avatar.querySelector('img');
	var spinDir = 1;                                // flipped before first use

	avatar.addEventListener('pointerenter', function (e) {
		if (e.pointerType !== 'mouse') { return; }  // touch: no sticky hover spin
		spinDir = -spinDir;                         // -1 = anticlockwise
		avatar.style.setProperty('--spin', spinDir * 360 + 'deg');
		photo.style.transition = '';
		photo.style.transform = '';
		avatar.classList.add('is-spinning');
	});

	avatar.addEventListener('pointerleave', function (e) {
		if (!avatar.classList.contains('is-spinning')) { return; }
		// freeze at the current angle, then finish the turn in the same
		// direction and come to rest upright
		var m = getComputedStyle(photo).transform;
		var angle = 0;
		if (m && m !== 'none' && window.DOMMatrix) {
			var mx = new DOMMatrix(m);
			angle = Math.atan2(mx.b, mx.a) * 180 / Math.PI;
		}
		var a = (angle + 360) % 360;                    // 0..360, clockwise
		var from = spinDir > 0 ? a - 360 : a;           // so that 0 is ahead of us
		if (a < 1 || a > 359) { from = 0; }             // already upright
		var left = Math.abs(from);

		avatar.classList.remove('is-spinning');
		photo.style.transition = 'none';
		photo.style.transform = 'rotate(' + from + 'deg)';
		void photo.offsetWidth;                         // apply before animating
		photo.style.transition = 'transform ' + (0.25 + left / 360 * 0.9).toFixed(2) +
			's cubic-bezier(0.2, 0.6, 0.3, 1)';
		photo.style.transform = 'rotate(0deg)';
	});

	// --- Display font for the sidebar lettering (see "Sidebar lettering" in site.css)
	var font = document.createElement('link');
	font.rel = 'stylesheet';
	font.href = 'https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@600;700&display=swap';
	document.head.appendChild(font);

	// --- Split the name into per-letter spans so it can type itself out on
	//     load and re-type on hover. Words stay unbreakable groups so the
	//     name still wraps between words; a visually hidden copy keeps the
	//     full text for screen readers.
	var TYPE_MS = 38;                           // one keystroke
	var typingEnds = 0;

	function splitLetters(el, startDelay) {
		var text = el.textContent;
		el.textContent = '';

		var sr = document.createElement('span');
		sr.className = 'lt__sr';
		sr.textContent = text;
		el.appendChild(sr);

		var wrap = document.createElement('span');
		wrap.className = 'lt';
		wrap.setAttribute('aria-hidden', 'true');

		// t counts keystrokes, so the space between words costs one too
		var t = 0;
		text.split(' ').forEach(function (word, w) {
			if (w > 0) { wrap.appendChild(document.createTextNode(' ')); t++; }
			var ws = document.createElement('span');
			ws.className = 'lt__word';
			for (var c = 0; c < word.length; c++) {
				var s = document.createElement('span');
				s.className = 'lt__ch';
				s.textContent = word[c];
				s.style.setProperty('--i', t);
				s.style.setProperty('--d', startDelay + t * TYPE_MS);
				ws.appendChild(s);
				t++;
			}
			wrap.appendChild(ws);
		});
		el.appendChild(wrap);
		typingEnds = Math.max(typingEnds, startDelay + t * TYPE_MS);
	}

	splitLetters(host.querySelector('#logo'), 150);

	// entrance types once; afterwards only the hover re-type animates
	host.classList.add('is-entering');
	setTimeout(function () { host.classList.remove('is-entering'); }, typingEnds + 300);
})();
