# Sensory Bazaar: the Trade of Perception

markdown

## [Visual Amber: The Sight Tax]

The *eyes* bid in gold—
a flicker of firefly stock,
light’s liquid lot,
sold in rods and cones’ vault.

A blink is transaction,
a glance, the toll:
*pupils* mint attention
like coins of sun and scroll.

What’s cheap to see?
The sky’s broadsheet,
trees’ green receipt—
yet faces, rare as spice,
demand the iris’ fee,
a gaze’s fleet
ledger of sacrifice.

---

## [Auditory Teal: The Sound Surplus]

Ears trade in tides—
syllables like silver,
chatter’s loose change,
spun in the mind’s wide.

A whisper? Barely spent.
A shout? A debt.
*The cochlea’s* accountant
tallies what’s kept—

what’s spent on song,
what’s saved for silence,
each note a bond,
each pause, a balance.

---

## [Tactile Violet: The Touch Exchange]

Fingers deal in velvet,
in gravel, in rain—
each texture’s tender share,
each press, a silent claim.

A brush is borrowed,
a grip, a lease,
*nerve-ends* tally pleasure
against the skin’s release.

What’s warm is hoarded,
what’s cold, let go—
the hand’s own marketplace,
dealing in the slow

currency of *feel*,
where every touch
is both the yield
and the cost too much.



<style>
  @keyframes ledger-shimmer {
    0% { background-position: 0% 50%; }
    100% { background-position: 100% 50%; }
  }
  .visual-amber { color: #FFBF69; background: linear-gradient(90deg, transparent 0%, rgba(255, 191, 105, 0.1) 50%, transparent 100%); animation: ledger-shimmer 4s ease-in-out infinite; }
  .auditory-teal { color: #40E0D0; background: linear-gradient(90deg, transparent 0%, rgba(64, 224, 208, 0.1) 50%, transparent 100%); animation: ledger-shimmer 5s ease-in-out infinite; }
  .tactile-violet { color: #9370DB; background: linear-gradient(90deg, transparent 0%, rgba(147, 112, 219, 0.1) 50%, transparent 100%); animation: ledger-shimmer 6s ease-in-out infinite; }
  .braille-break::after { content: "•••"; display: inline-block; margin-left: 0.2em; font-size: 0.5em; }
</style>

<div class="poem-container">
  <div class="visual-amber">
    <p><strong>Visual Amber:</strong> The Sight Tax</p>
    <p>The <em>eyes</em> bid in gold—<br>a flicker of firefly stock,<br>light’s liquid lot,<br>sold in rods and cones’ vault.<br>brAille-break</p>
    <p>A blink is transaction,<br>a glance, the toll:<br><em>pupils</em> mint attention<br>like coins of sun and scroll.<br>brAille-break</p>
    <p>What’s cheap to see?<br>The sky’s broadsheet,<br>trees’ green receipt—<br>yet faces, rare as spice,<br>demand the iris’ fee,<br>a gaze’s fleet<br>ledger of sacrifice.</p>
  </div>

  <hr>

  <div class="auditory-teal">
    <p><strong>Auditory Teal:</strong> The Sound Surplus</p>
    <p>Ears trade in tides—<br>syllables like silver,<br>chatter’s loose change,<br>spun in the mind’s wide.<br>brAille-break</p>
    <p>A whisper? Barely spent.<br>A shout? A debt.<br><em>The cochlea’s</em> accountant<br>tallies what’s kept—<br>brAille-break</p>
    <p>what’s spent on song,<br>what’s saved for silence,<br>each note a bond,<br>each pause, a balance.</p>
  </div>

  <hr>

  <div class="tactile-violet">
    <p><strong>Tactile Violet:</strong> The Touch Exchange</p>
    <p>Fingers deal in velvet,<br>in gravel, in rain—<br>each texture’s tender share,<br>each press, a silent claim.<br>brAille-break</p>
    <p>A brush is borrowed,<br>a grip, a lease,<br><em>nerve-ends</em> tally pleasure<br>against the skin’s release.<br>brAille-break</p>
    <p>What’s warm is hoarded,<br>what’s cold, let go—<br>the hand’s own marketplace,<br>dealing in the slow

currency of <em>feel</em>,<br>where every touch<br>is both the yield<br>and the cost too much.</p>
  </div>
</div>

<script>
  // Scroll-speed color modulation
  document.addEventListener('scroll', () => {
    const scrollSpeed = window.scrollY - (window.lastScrollY || 0);
    window.lastScrollY = window.scrollY;
    const hueShift = scrollSpeed * 0.5;
    document.querySelectorAll('.visual-amber').forEach(el => {
      el.style.color = `hsl(${30 + hueShift}, 80%, 70%)`;
    });
    document.querySelectorAll('.auditory-teal').forEach(el => {
      el.style.color = `hsl(${170 + hueShift}, 80%, 65%)`;
    });
    document.querySelectorAll('.tactile-violet').forEach(el => {
      el.style.color = `hsl(${260 + hueShift}, 80%, 70%)`;
    });
  });
  
  // Braille-like rhythm pulses
  const pulseElements = document.querySelectorAll('.braille-break::after');
  setInterval(() => {
    pulseElements.forEach(el => {
      el.style.opacity = el.style.opacity === '0.2' ? '1' : '0.2';
    });
  }, 800);
</script>