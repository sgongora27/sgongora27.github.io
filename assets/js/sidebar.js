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

	// --- Display font for the sidebar lettering (see "Sidebar lettering" in site.css)
	var font = document.createElement('link');
	font.rel = 'stylesheet';
	font.href = 'https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@600;700&display=swap';
	document.head.appendChild(font);

	// --- Split the name and menu labels into per-letter spans so each
	//     letter can animate on its own. Words stay unbreakable groups so
	//     labels still wrap between words; a visually hidden copy keeps the
	//     full text for screen readers.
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

		var i = 0;
		text.split(' ').forEach(function (word, w) {
			if (w > 0) { wrap.appendChild(document.createTextNode(' ')); }
			var ws = document.createElement('span');
			ws.className = 'lt__word';
			for (var c = 0; c < word.length; c++) {
				var s = document.createElement('span');
				s.className = 'lt__ch';
				s.textContent = word[c];
				s.style.setProperty('--i', i);
				s.style.setProperty('--d', startDelay + i * 22);
				ws.appendChild(s);
				i++;
			}
			wrap.appendChild(ws);
		});
		el.appendChild(wrap);
	}

	splitLetters(host.querySelector('#logo'), 80);
	var links = host.querySelectorAll('#nav > ul > li > a');
	for (var k = 0; k < links.length; k++) {
		splitLetters(links[k], 260 + k * 90);
	}

	// entrance runs once; afterwards only the hover wave animates letters
	host.classList.add('is-entering');
	setTimeout(function () { host.classList.remove('is-entering'); }, 1600);
})();
