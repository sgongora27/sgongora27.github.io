/* Bouncing d8 in the bottom-left corner.
   - idle: bounces in place (CSS animation on .dice__body)
   - hover: shakes (CSS)
   - click: thrown upwards, falls with gravity, bounces off the floor and
     the screen edges, then settles showing a random face.
   - press and hold: charges (squashes, trembles, glows); the longer the
     hold, the higher the throw, up to MAX_HANG seconds in the air.
   Styles live in site.css (section "Dice"). */
(function () {
	// octahedron seen face-on: a hexagon outline, the front face as an
	// upright triangle and three shaded side faces around it
	var OUTLINE = '50,4 89.8,27 89.8,73 50,96 10.2,73 10.2,27';
	var FRONT = '50,4 89.8,73 10.2,73';

	var btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'dice is-idle';
	btn.setAttribute('aria-label', 'Roll the d8');
	btn.innerHTML =
		'<span class="dice__body">' +
			'<svg viewBox="0 0 100 100" aria-hidden="true">' +
				'<polygon class="dice__side" points="' + OUTLINE + '" />' +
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
		do { n = 1 + Math.floor(Math.random() * MAX); } while (n === current);
		showFace(n);
	}

	var MAX = 8;
	showFace(MAX);

	var reduceMotion = window.matchMedia &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// --- physics state (px, px/s, deg) ---
	var GRAVITY = 2400;
	var MAX_HANG = 2;                           // s in the air at full charge
	var FULL_CHARGE_MS = 1200;                  // hold this long for full power
	var x = 0, y = 0, vx = 0, vy = 0, rot = 0, spin = 0;
	var gravity = GRAVITY;
	var flying = false, last = 0, landTimer = 0;

	var body = btn.querySelector('.dice__body');
	var svg = btn.querySelector('svg');
	var charging = false, chargeStart = 0;

	function render() {
		btn.style.transform = 'translate(' + x + 'px,' + (-y) + 'px) rotate(' + rot + 'deg)';
	}

	// right wall: the sidebar's left edge when it's on screen (docked on
	// desktop, or the open slide-out menu on mobile), else the window edge
	var sidebar = document.getElementById('header');

	function rightWall() {
		var w = window.innerWidth;
		if (sidebar) {
			var r = sidebar.getBoundingClientRect();
			if (r.width > 0 && r.left > 0 && r.left < w) { return r.left; }
		}
		return w;
	}

	function maxX() {
		var left = btn.offsetLeft;              // the CSS `left` gap
		return Math.max(0, rightWall() - left * 2 - btn.offsetWidth);
	}

	function step(now) {
		// a frame's timestamp is when the frame began, which can be a few ms
		// *before* the throw was handled: clamp so time never runs backwards
		var dt = Math.max(0, Math.min((now - last) / 1000, 0.032));
		last = Math.max(last, now);

		vy -= gravity * dt;
		x += vx * dt;
		y += vy * dt;
		rot += spin * dt;

		// side walls
		var mx = maxX();
		if (x < 0) { x = 0; vx = Math.abs(vx) * 0.7; }
		if (x > mx) { x = mx; vx = -Math.abs(vx) * 0.7; }

		// floor (only when coming down, never on the way up)
		if (y <= 0 && vy <= 0) {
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

	// natural 8: glow + sparks + "CRITICAL!"; natural 1: grey die + smoke
	function crit(hit) {
		var r = btn.getBoundingClientRect();
		var cx = r.left + r.width / 2, cy = r.top + r.height / 2;

		function spawn(node, life, x) {
			node.style.left = (x === undefined ? cx : x) + 'px';
			node.style.top = cy + 'px';
			document.body.appendChild(node);
			setTimeout(function () {
				if (node.parentNode) { node.parentNode.removeChild(node); }
			}, life);
		}

		if (!reduceMotion) {
			if (hit) {
				for (var s = 0; s < 16; s++) {
					var a = (s / 16) * Math.PI * 2 + Math.random() * 0.4;
					var d = 34 + Math.random() * 46;
					var sp = document.createElement('span');
					sp.className = 'dice-spark';
					sp.style.setProperty('--dx', Math.cos(a) * d + 'px');
					sp.style.setProperty('--dy', Math.sin(a) * d - 18 + 'px');
					sp.style.animationDelay = Math.random() * 80 + 'ms';
					spawn(sp, 1000);
				}
			} else {
				// a few sad puffs of smoke drifting up
				for (var p = 0; p < 6; p++) {
					var puff = document.createElement('span');
					puff.className = 'dice-smoke';
					puff.style.setProperty('--dx', (Math.random() - 0.5) * 40 + 'px');
					puff.style.setProperty('--dy', -(40 + Math.random() * 40) + 'px');
					puff.style.animationDelay = p * 90 + 'ms';
					spawn(puff, 1700);
				}
			}
		}

		// only a natural 8 gets a word; a 1 speaks through the die alone
		if (hit) {
			var label = document.createElement('span');
			label.className = 'dice-crit';
			label.textContent = 'CRITICAL!';
			label.setAttribute('role', 'status');
			spawn(label, 1500);
			// keep the label on screen when the die sits near an edge
			var half = label.offsetWidth / 2 + 8;
			label.style.left = Math.min(Math.max(cx, half), window.innerWidth - half) + 'px';
		}

		var cls = hit ? 'is-crit' : 'is-fumble';
		btn.classList.add(cls);
		setTimeout(function () { btn.classList.remove(cls); }, hit ? 900 : 1400);
	}

	function checkCrit(delay) {
		if (current !== MAX && current !== 1) { return; }
		var hit = current === MAX;
		if (delay) { setTimeout(function () { crit(hit); }, delay); } else { crit(hit); }
	}

	function settle() {
		flying = false;
		y = 0; vy = 0; vx = 0; spin = 0;
		rot = Math.round(rot / 360) * 360;      // come to rest upright
		btn.classList.add('is-landing');
		render();
		checkCrit(250);
		landTimer = setTimeout(function () {
			landTimer = 0;
			btn.classList.remove('is-landing', 'is-flying');
			rot = 0;                            // same look, avoids huge angles
			render();
			if (!charging) { btn.classList.add('is-idle'); }
		}, 320);
	}

	// power: 0 = quick click (normal hop), 1 = fully charged (MAX_HANG in the air)
	function throwDie(power) {
		if (reduceMotion) {
			randomFace();
			checkCrit(0);
			return;
		}

		var dir = Math.random() < 0.5 ? -1 : 1;
		// throw towards the open side when sitting near an edge
		if (x < 40) { dir = 1; } else if (x > maxX() - 40) { dir = -1; }

		// pick the time in the air, then the gravity/launch speed that give
		// that hang time without the die leaving the top of the screen
		var v0 = 950 + Math.random() * 350;
		var hang = 2 * v0 / GRAVITY;
		hang += (MAX_HANG - hang) * power;
		var room = Math.max(120, window.innerHeight - btn.offsetHeight - 40 - y);
		gravity = Math.min(GRAVITY, 8 * room / (hang * hang));
		vy = gravity * hang / 2;

		vx = dir * (180 + Math.random() * 280) * (1 + power * 0.6);
		spin = dir * (540 + Math.random() * 540) * (1 + power);

		if (landTimer) { clearTimeout(landTimer); landTimer = 0; }
		btn.classList.remove('is-idle', 'is-landing');
		btn.classList.add('is-flying');
		if (!flying) {
			flying = true;
			last = performance.now();
			requestAnimationFrame(step);
		}
	}

	// --- charging: hold to squash the die down, release to launch ---
	function chargeLevel() {
		var t = Math.min(1, (performance.now() - chargeStart) / FULL_CHARGE_MS);
		return 1 - (1 - t) * (1 - t);           // ease-out: fills fast, tops off
	}

	function chargeFrame() {
		if (!charging) { return; }
		var c = chargeLevel();
		var jx = (Math.random() - 0.5) * 3 * c;
		var jr = (Math.random() - 0.5) * 6 * c;
		body.style.transform = 'translateX(' + jx + 'px) rotate(' + jr + 'deg) ' +
			'scale(' + (1 + 0.16 * c) + ',' + (1 - 0.3 * c) + ')';
		svg.style.filter = 'drop-shadow(0 0 ' + (2 + 12 * c) + 'px rgba(255, 196, 140, ' + (0.9 * c) + ')) ' +
			'drop-shadow(0 3px 3px rgba(0, 0, 0, 0.25))';
		requestAnimationFrame(chargeFrame);
	}

	function startCharge() {
		if (charging) { return; }
		// in the air (or reduced motion): no wind-up, just throw
		if (flying || reduceMotion) { throwDie(0); return; }
		charging = true;
		chargeStart = performance.now();
		btn.classList.remove('is-idle');
		btn.classList.add('is-charging');
		requestAnimationFrame(chargeFrame);
	}

	function endCharge(launch) {
		if (!charging) { return; }
		var power = chargeLevel();
		charging = false;
		btn.classList.remove('is-charging');
		body.style.transform = '';
		svg.style.filter = '';
		if (launch) {
			throwDie(power);
		} else if (!flying) {
			btn.classList.add('is-idle');
		}
	}

	btn.addEventListener('pointerdown', function (e) {
		if (e.button !== 0) { return; }
		e.preventDefault();
		startCharge();
	});
	window.addEventListener('pointerup', function () { endCharge(true); });
	window.addEventListener('pointercancel', function () { endCharge(false); });
	window.addEventListener('blur', function () { endCharge(false); });

	// keyboard: hold Space / Enter to charge
	btn.addEventListener('keydown', function (e) {
		if (e.key !== ' ' && e.key !== 'Enter') { return; }
		e.preventDefault();
		if (!e.repeat) { startCharge(); }
	});
	btn.addEventListener('keyup', function (e) {
		if (e.key !== ' ' && e.key !== 'Enter') { return; }
		e.preventDefault();
		endCharge(true);
	});
	btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });

	// keep the die on screen if the window shrinks
	window.addEventListener('resize', function () {
		if (!flying && x > maxX()) { x = maxX(); render(); }
	});
})();
