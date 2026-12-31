/* Memories feed — rendered by assets/js/timeline.js into
   <div class="tl-mount" data-source="MEMORIES" data-variant="feed">.

   Entries sharing a `year` are grouped under one heading and laid out in a
   photo grid. Fields: year (required), img, alt, text, place, date.
   `text` is inserted as HTML; the rest as plain text.

   Order is automatic: years descending, then entries by the month in `date`
   ("June 2026") descending. Entries with no month keep their file position. */

window.MEMORIES = [
	{
		year: 2026,
		img: "images/memories/g2026.jpg",
		alt: "Having a nice summer chat with G",
		place: "Montevideo, Uruguay",
		date: "December 2026",
		text: "Having a nice summer chat with G. Pic by <a href=\"https://linktr.ee/agusparnizari\" target=\"_blank\" rel=\"noopener\">agusparnizari</a>"
	},
	{
		year: 2026,
		img: "images/memories/iccc2026.jpeg",
		alt: "Presenting a poster at ICCC'26 in Coimbra, Portugal",
		place: "Coimbra, Portugal",
		date: "June 2026",
		text: "Presenting a poster at ICCC'26, which later won the Best Poster Award! :)"
	},
	{
		year: 2025,
		img: "images/memories/ep2025.jpg",
		alt: "reverberating landscapes EP artwork",
		date: "December 2025",
		text: "My first album as Emberlyf. Available on Bandcamp!"
	},
	{
		year: 2025,
		img: "images/memories/mscdefense2025.jpg",
		alt: "MSc thesis defense",
		place: "Montevideo, Uruguay",
		date: "August 2025",
		text: "End of MSc. Start of PhD."
	},
	{
		year: 2025,
		img: "images/memories/khipu2025.jpg",
		alt: "Khipu 2025",
		place: "Santiago de Chile, Chile",
		date: "March 2025",
		text: "Presenting my MSc thesis as a poster at Khipu 2025...some weeks before defending!"
	},
	{
		year: 2024,
		img: "images/memories/agus2024.jpg",
		alt: "With Agus in Jönköping",
		place: "Jönköping, Sweden",
		date: "June 2024",
		text: "Agus and I, many years later, just married :D"
	},
	{
		year: 2024,
		img: "images/memories/iccc2024.png",
		alt: "Presenting PAYADOR at ICCC'24 in Jönköping, Sweden",
		place: "Jönköping, Sweden",
		date: "June 2024",
		text: "Presenting <a href=\"https://pln-fing-udelar.github.io/payador/\" target=\"_blank\" rel=\"noopener\">PAYADOR</a> at ICCC'24."
	},
	{
		year: 2024,
		img: "images/memories/naacl2024.jpg",
		alt: "NAACL 2024",
		place: "Mexico City, Mexico",
		date: "June 2024",
		text: "I wasn't there, but this was on the screen the day we won the Theme Award at NAACL 2024!"
	},
	{
		year: 2023,
		img: "images/memories/gala2023.jpg",
		alt: "GALA 2023",
		place: "Dublin, Ireland",
		date: "December 2023",
		text: "Presenting the first paper of my MSc!"
	},
	{
		year: 2023,
		img: "images/memories/khipu2023.jpg",
		alt: "Khipu 2023",
		place: "Montevideo, Uruguay",
		date: "March 2023",
		text: "Khipu 2023, right at the start of my MSc!"
	},
	{
		year: 2022,
		img: "images/memories/lrec2022.jpg",
		alt: "LREC 2022",
		place: "Marseille, France",
		date: "June 2022",
		text: "Presenting the Jojajovai corpus with Luis :)"
	},
	{
		year: 2022,
		img: "images/memories/obradoiro2022.png",
		alt: "Praza do Obradoiro, Santiago de Compostela",
		place: "Santiago de Compostela, Galicia",
		date: "June 2022",
		text: "Finally. Galiza!"
	},
	{
		year: 2017,
		img: "images/memories/agus_2017.jpg",
		alt: "With Agus",
		place: "Montevideo, Uruguay",
		date: "May 2017",
		text: "Agus and I, many years ago."
	},
	{
		year: 2016,
		img: "images/memories/celta2016.jpg",
		alt: "Meeting Celta de Vigo players in Montevideo",
		place: "Montevideo, Uruguay",
		text: "In 2016, Celta traveled to MVD to play two matches. I went to the airport to meet them!"
	},
	{
		year: 2012,
		img: "images/memories/fede2012.jpg",
		alt: "Playing music with Fede",
		place: "Montevideo, Uruguay",
		date: "June 2012",
		text: "Fede getting ready to record my guitars for the first Taltrum LP (never released 🥹)."
	},
	{
		year: 2010,
		img: "images/memories/taltrum2010.jpg",
		alt: "Taltrum",
		place: "Montevideo, Uruguay",
		date: "December 2010",
		text: "One of Taltrum's first concerts. Here with Charly López, who's a legend of the Uruguayan metal scene."
	},
	{
		year: "Early days",
		img: "images/memories/bw_memory.jpg",
		alt: "Childhood memory",
		place: "?",
		date: "199x",
		text: "A start in black and white."
	}
];
