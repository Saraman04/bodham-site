# Mirror Loop as Computational Proxy

plaintext
  // begin loop
  int mind = 0;
  while (world != empty) {
    mind += sense(world);

    // The calculator hums,
    // its screen a quiet sum.

    world = predict(mind);
    mind  = act(world);

    // The dancer turns,
    // her echo softly burns.

    world = watch(mind);
  }

  // suspend loop
  save_state(mind);
  // The ants converge,
  // a grain they gently urge.


<style>
body {
  font-family: 'IBM Plex Mono', monospace;
  background-color: #f5f5f5;
  color: #333;
  line-height: 1.6;
  max-width: 600px;
  margin: 2rem auto;
  padding: 2rem;
  text-align: left;
}
pre {
  background-color: #e8e8e8;
  padding: 1.5rem;
  border-radius: 4px;
  overflow-x: auto;
  tab-size: 2;
}
.comment {
  color: #666;
  font-style: italic;
}
.code-line {
  margin-left: 1rem;
}
.poem-line {
  margin-left: 3rem;
  margin-bottom: 0.5rem;
}
</style>

> *Read it twice: the eye jumps, the mirror hums.*