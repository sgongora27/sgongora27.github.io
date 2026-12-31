/* Data-driven timeline: renders a grouped-by-year feed/cards list from a
   global data array, then wires scroll-reveal, an optional photo lightbox,
   and an optional sticky year index.

   Markup on the page:
     <div class="tl-mount" data-source="MEMORIES" data-variant="feed"></div>
     <div class="tl-mount" data-source="MUSIC"     data-variant="cards"></div>
     <div class="tl-mount" data-source="ART"       data-variant="grid"></div>
   `data-source` names a global (window.MEMORIES / window.MUSIC / window.ART)
   shipped by assets/data/*.js. The feed and cards variants group entries
   sharing a `year` under one marker on a timeline spine, in array order;
   the grid variant ignores `year` entirely (use it when the year would be
   misleading, e.g. a work's release date rather than when it mattered to
   you) and instead groups entries sharing a `tag` under one heading, in
   array order — so category order is controlled by ordering the data file.

   Item fields: year (required for feed/cards), tag (required for grid),
   img, alt, and either place/date/text (feed) or title/tag/text (cards,
   text optional — cards without it render compact, title/tag only) or
   title (grid — tag is used only as the group heading, never shown on
   the card itself; text is never shown). `title` / `text` are inserted
   as HTML; everything else as plain text.

   - The photo lightbox wires up only if the page has #lightbox and one or
     more <button class="memory-photo"> elements were rendered.
*/
(function () {

	// --- Helpers -----------------------------------------------------------
	var PIN_SVG = '<svg class="memory-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
	var CAL_SVG = '<svg class="memory-cal" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M7 2.75a.75.75 0 0 0-1.5 0V4h-.75A1.75 1.75 0 0 0 3 5.75v13.5c0 .966.784 1.75 1.75 1.75h14.5A1.75 1.75 0 0 0 21 19.25V5.75A1.75 1.75 0 0 0 19.25 4h-.75V2.75a.75.75 0 0 0-1.5 0V4H7V2.75ZM19.5 9.5h-15v9.75c0 .138.112.25.25.25h14.5a.25.25 0 0 0 .25-.25V9.5Z"/></svg>';

	function slugify(s) {
		return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
	}

	function el(tag, className) {
		var node = document.createElement(tag);
		if (className) { node.className = className; }
		return node;
	}

	function uniqueYears(items) {
		var seen = {}, out = [];
		items.forEach(function (it) {
			var key = String(it.year);
			if (!seen[key]) { seen[key] = true; out.push(it.year); }
		});
		return out;
	}

	function uniqueTags(items) {
		var seen = {}, out = [];
		items.forEach(function (it) {
			var key = String(it.tag);
			if (!seen[key]) { seen[key] = true; out.push(it.tag); }
		});
		return out;
	}

	// Newest first: year descending, then month descending (parsed from
	// `date`, e.g. "June 2026"). An entry without a month takes the month of
	// the entry before it in the file, so undated ones keep their place.
	var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
		'august', 'september', 'october', 'november', 'december'];

	function sortByRecency(items) {
		var lastYear = null, lastMonth = 12;
		var keyed = items.map(function (it, i) {
			if (String(it.year) !== lastYear) { lastYear = String(it.year); lastMonth = 12; }
			var m = String(it.date || '').toLowerCase().match(/[a-z]+/);
			var idx = m ? MONTHS.indexOf(m[0]) : -1;
			if (idx >= 0) { lastMonth = idx + 1; }
			return { it: it, year: Number(it.year) || 0, month: lastMonth, i: i };
		});
		keyed.sort(function (a, b) {
			return (b.year - a.year) || (b.month - a.month) || (a.i - b.i);
		});
		return keyed.map(function (k) { return k.it; });
	}

	function titleCase(s) {
		s = String(s || '');
		return s.charAt(0) + s.slice(1).toLowerCase();
	}

	// --- Node builders ---------------------------------------------------
	function memoryNode(it) {
		var article = el('article', 'memory');

		var photo = el('button', 'memory-photo');
		photo.type = 'button';
		var img = el('img');
		img.src = it.img;
		img.alt = it.alt || it.title || '';
		photo.appendChild(img);
		article.appendChild(photo);

		var body = el('div', 'memory-body');

		if (it.place || it.date) {
			var loc = el('p', 'memory-loc');
			if (it.place) {
				loc.insertAdjacentHTML('beforeend', PIN_SVG);
				var place = el('span', 'memory-place');
				place.textContent = it.place;
				loc.appendChild(place);
			}
			if (it.date) {
				var date = el('span', 'memory-date');
				date.insertAdjacentHTML('beforeend', CAL_SVG);
				date.appendChild(document.createTextNode(it.date));
				loc.appendChild(date);
			}
			body.appendChild(loc);
		}

		var text = el('p', 'memory-text');
		text.innerHTML = it.text || '';
		body.appendChild(text);

		article.appendChild(body);
		return article;
	}

	function artworkNode(it) {
		var card = el('div', 'tl-card' + (it.text ? '' : ' tl-card-compact'));

		var img = el('img');
		img.src = it.img;
		img.alt = it.alt || it.title || '';
		card.appendChild(img);

		var cardBody = el('span', 'tl-card-body');

		var head = el('span', 'tl-card-head');
		var h3 = el('h3');
		h3.innerHTML = it.title || '';
		head.appendChild(h3);
		if (it.tag) {
			var tag = el('span', 'tl-tag');
			tag.textContent = it.tag;
			head.appendChild(tag);
		}
		cardBody.appendChild(head);

		if (it.text) {
			var p = el('p');
			p.innerHTML = it.text;
			cardBody.appendChild(p);
		}

		card.appendChild(cardBody);
		return card;
	}

	function gridCardNode(it) {
		var card = el('div', 'tl-grid-card');

		var imgWrap = el('div', 'tl-grid-card-img');
		var img = el('img');
		img.src = it.img;
		img.alt = it.alt || it.title || '';
		imgWrap.appendChild(img);
		card.appendChild(imgWrap);

		var body = el('div', 'tl-grid-card-body');
		var h3 = el('h3');
		h3.innerHTML = it.title || '';
		body.appendChild(h3);
		card.appendChild(body);

		return card;
	}

	// --- Timeline builder ----------------------------------------------
	function buildTimeline(items, variant) {
		if (variant === 'grid') {
			var gridFrag = document.createDocumentFragment();
			uniqueTags(items).forEach(function (tag) {
				var heading = el('h3', 'tl-grid-heading');
				heading.textContent = titleCase(tag);
				gridFrag.appendChild(heading);

				var grid = el('div', 'tl-grid');
				items.forEach(function (it) {
					if (it.tag !== tag) { return; }
					grid.appendChild(gridCardNode(it));
				});
				gridFrag.appendChild(grid);
			});
			return gridFrag;
		}

		var frag = document.createDocumentFragment();
		var isFeed = variant === 'feed';
		if (isFeed) { items = sortByRecency(items); }
		var years = uniqueYears(items);

		if (isFeed && years.length > 1) {
			var nav = el('nav', 'tl-index');
			nav.setAttribute('aria-label', 'Jump to a year');
			years.forEach(function (y) {
				var a = el('a');
				a.href = '#y-' + slugify(y);
				a.textContent = y;
				nav.appendChild(a);
			});
			frag.appendChild(nav);
		}

		// feed: one section per year, its memories laid out in a photo grid
		if (isFeed) {
			years.forEach(function (y) {
				var section = el('section', 'tl-year-block');
				section.id = 'y-' + slugify(y);

				var heading = el('h3', 'tl-year-heading');
				heading.textContent = y;
				section.appendChild(heading);

				var grid = el('div', 'memory-grid');
				items.forEach(function (it) {
					if (String(it.year) !== String(y)) { return; }
					grid.appendChild(memoryNode(it));
				});
				section.appendChild(grid);
				frag.appendChild(section);
			});
			return frag;
		}

		var ol = el('ol', 'tl-timeline');
		years.forEach(function (y) {
			var li = el('li', 'tl-entry');
			li.id = 'y-' + slugify(y);

			var yearLabel = el('span', 'tl-year');
			yearLabel.textContent = y;
			li.appendChild(yearLabel);

			var group = el('div', 'tl-group');
			items.forEach(function (it) {
				if (String(it.year) !== String(y)) { return; }
				group.appendChild(isFeed ? memoryNode(it) : artworkNode(it));
			});
			li.appendChild(group);
			ol.appendChild(li);
		});
		frag.appendChild(ol);
		return frag;
	}

	// --- Render every mount point -------------------------------------
	document.querySelectorAll('.tl-mount').forEach(function (mount) {
		var data = window[mount.getAttribute('data-source')];
		if (!data) { return; }
		mount.appendChild(buildTimeline(data, mount.getAttribute('data-variant')));
	});

	// --- Scroll-reveal -------------------------------------------------
	var entries = document.querySelectorAll('.tl-entry, .tl-grid-card, .memory');
	if ('IntersectionObserver' in window) {
		var io = new IntersectionObserver(function (obs) {
			obs.forEach(function (e) {
				if (e.isIntersecting) {
					e.target.classList.add('is-visible');
					io.unobserve(e.target);
				}
			});
		}, { threshold: 0.2 });
		entries.forEach(function (el) { io.observe(el); });
	} else {
		entries.forEach(function (el) { el.classList.add('is-visible'); });
	}

	// Generic open/close for a fixed overlay toggled with .is-open
	function overlay(el, closeBtn) {
		var lastFocused = null;
		return {
			open: function (trigger) {
				lastFocused = trigger || null;
				el.classList.add('is-open');
				el.setAttribute('aria-hidden', 'false');
				document.body.style.overflow = 'hidden';
				if (closeBtn) { closeBtn.focus(); }
			},
			close: function () {
				el.classList.remove('is-open');
				el.setAttribute('aria-hidden', 'true');
				document.body.style.overflow = '';
				if (lastFocused) { lastFocused.focus(); }
			},
			isOpen: function () { return el.classList.contains('is-open'); }
		};
	}

	// --- Photo lightbox (memories feed) -----------------------------
	var lightbox = document.getElementById('lightbox');
	var photos = document.querySelectorAll('button.memory-photo');
	if (lightbox && photos.length) {
		var lbImg = document.getElementById('lightboxImg');
		var lbClose = lightbox.querySelector('.lightbox-close');
		var lb = overlay(lightbox, lbClose);

		photos.forEach(function (btn) {
			btn.addEventListener('click', function () {
				var inner = btn.querySelector('img');
				lbImg.src = btn.getAttribute('data-full') || (inner ? inner.src : '');
				lbImg.alt = inner ? inner.alt : '';
				lb.open(btn);
			});
		});

		lbClose.addEventListener('click', lb.close);
		lightbox.addEventListener('click', function (e) {
			if (e.target !== lbImg) { lb.close(); }
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && lb.isOpen()) { lb.close(); }
		});
	}

	// --- Sticky year index: highlight the year currently in view -----
	var index = document.querySelector('.tl-index');
	if (index && 'IntersectionObserver' in window) {
		var links = {};
		index.querySelectorAll('a[href^="#"]').forEach(function (a) {
			links[a.getAttribute('href').slice(1)] = a;
		});

		var setCurrent = function (id) {
			var a = links[id];
			if (!a || a.classList.contains('is-current')) { return; }
			Object.keys(links).forEach(function (k) { links[k].classList.remove('is-current'); });
			a.classList.add('is-current');
			// keep the active chip visible within the horizontal strip
			var pad = 16;
			if (a.offsetLeft < index.scrollLeft + pad) {
				index.scrollTo({ left: a.offsetLeft - pad, behavior: 'smooth' });
			} else if (a.offsetLeft + a.offsetWidth > index.scrollLeft + index.clientWidth - pad) {
				index.scrollTo({ left: a.offsetLeft + a.offsetWidth - index.clientWidth + pad, behavior: 'smooth' });
			}
		};

		var spy = new IntersectionObserver(function (obs) {
			obs.forEach(function (e) {
				if (e.isIntersecting && e.target.id) { setCurrent(e.target.id); }
			});
		}, { rootMargin: '-25% 0px -65% 0px' });

		Object.keys(links).forEach(function (id) {
			var el = document.getElementById(id);
			if (el) { spy.observe(el); }
		});
	}
})();
