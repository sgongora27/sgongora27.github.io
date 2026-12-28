/* Bouncing d8 in the bottom-left corner.
   - idle: bounces in place (CSS animation on .dice__body)
   - hover: shakes (CSS)
   - click: thrown upwards, falls with gravity, bounces off the floor and
     the screen edges, then settles showing a random face.
   Styles live in site.css (section "Dice"). */
(function () {
	// octahedron seen face-on: a hexagon outline, the front face as an
	// upright triangle and three shaded side faces around it
	var HEX = '50,4 89.8,27 89.8,73 50,96 10.2,73 10.2,27';
	var FRONT = '50,4 89.8,73 10.2,73';

	var btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'dice is-idle';
	btn.setAttribute('aria-label', 'Roll the d8');
	btn.innerHTML =
		'<span class="dice__body">' +
			'<svg viewBox="0 0 100 100" aria-hidden="true">' +
				'<polygon class="dice__side" points="' + HEX + '" />' +
				'<polygon class="dice__face" points="' + FRONT + '" />' +
				'<text class="dice__num" x="50" y="61" text-anchor="middle"></text>' +
			'</svg>' +
		'</span>';
	document.body.appendChild(btn);

	var num = btn.querySelector('.dice__num');
	var current = 0;

	function showFace(n) {
		current = n;
		num.textContent = n;
	}

	function randomFace() {
		var n;
		do { n = 1 + Math.floor(Math.random() * 8); } while (n === current);
		showFace(n);
	}

	showFace(8);

	var reduceMotion = window.matchMedia &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// --- physics state (px, px/s, deg) ---
	var GRAVITY = 2400;
	var x = 0, y = 0, vx = 0, vy = 0, rot = 0, spin = 0;
	var flying = false, last = 0;

	function render() {
		btn.style.transform = 'translate(' + x + 'px,' + (-y) + 'px) rotate(' + rot + 'deg)';
	}

	function maxX() {
		var left = btn.offsetLeft;              // the CSS `left` gap
		return Math.max(0, window.innerWidth - left * 2 - btn.offsetWidth);
	}

	function step(now) {
		var dt = Math.min((now - last) / 1000, 0.032);
		last = now;

		vy -= GRAVITY * dt;
		x += vx * dt;
		y += vy * dt;
		rot += spin * dt;

		// side walls
		var mx = maxX();
		if (x < 0) { x = 0; vx = Math.abs(vx) * 0.7; }
		if (x > mx) { x = mx; vx = -Math.abs(vx) * 0.7; }

		// floor
		if (y <= 0) {
			y = 0;
			if (vy < -140) {
				vy = -vy * 0.45;
				vx *= 0.75;
				spin *= 0.6;
				randomFace();
			} else {
				settle();
				return;
			}
		}

		render();
		requestAnimationFrame(step);
	}

	function settle() {
		flying = false;
		y = 0; vy = 0; vx = 0; spin = 0;
		rot = Math.round(rot / 360) * 360;      // come to rest upright
		btn.classList.add('is-landing');
		render();
		setTimeout(function () {
			btn.classList.remove('is-landing', 'is-flying');
			rot = 0;                            // same look, avoids huge angles
			render();
			btn.classList.add('is-idle');
		}, 320);
	}

	btn.addEventListener('click', function () {
		if (reduceMotion) { randomFace(); return; }

		var dir = Math.random() < 0.5 ? -1 : 1;
		// throw towards the open side when sitting near an edge
		if (x < 40) { dir = 1; } else if (x > maxX() - 40) { dir = -1; }

		vy = 950 + Math.random() * 350;
		vx = dir * (180 + Math.random() * 280);
		spin = dir * (540 + Math.random() * 540);

		if (!flying) {
			flying = true;
			btn.classList.remove('is-idle', 'is-landing');
			btn.classList.add('is-flying');
			last = performance.now();
			requestAnimationFrame(step);
		}
	});

	// keep the die on screen if the window shrinks
	window.addEventListener('resize', function () {
		if (!flying && x > maxX()) { x = maxX(); render(); }
	});
})();
