/* Shared sidebar / navbar — single source for all pages.

   Each page ships an empty <section id="header"></section> and
   <body data-nav="about | memories | art | music">, then loads this script
   *before* jquery/main.js so the HTML5UP chrome sees a populated sidebar.

   Edit the markup here once; every page picks it up. */
(function () {
	var host = document.getElementById('header');
	if (!host) { return; }

	var LAST_UPDATED = '04 September 2026';

	var nav = document.body.getAttribute('data-nav') || '';
	// in-page anchors on the home page, cross-page links everywhere else
	var home = nav === 'about' ? '' : 'index.html';
	function active(name) { return nav === name ? ' class="active"' : ''; }

	host.innerHTML = [
		'<header>',
			'<span class="image avatar"><img src="images/profile.jpeg" alt="" /></span>',
			'<h1 id="logo"><a href="' + (home || '#') + '">Santiago Góngora</a></h1>',
			'<p>Computer Science PhD student</p>',
		'</header>',
		'<nav id="nav">',
			'<ul>',
				'<li>',
					'<a href="' + home + '#Intro"' + active('about') + '>About me</a>',
					'<ul class="subnav">',
						'<li><a href="' + home + '#Updates">Updates</a></li>',
						'<li><a href="' + home + '#ResearchInterests">Research interests</a></li>',
					'</ul>',
				'</li>',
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
})();
