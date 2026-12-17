class NavigationEffect {
  constructor(navigation) {
    this.previous = null;
    this.current = null;
    this.navigation = navigation;
    this.anchors = this.navigation.querySelectorAll("a");

    this.anchors.forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        event.preventDefault();
        this.handlePrevious();
        this.handleCurrent(anchor);
      });
    });
  }

  animate(node, animationConfig = {}) {
    gsap.to(node, animationConfig);
  }

  handleCurrent(current) {
    this.current = current;
    this.current.classList.toggle("active");
    const blueNode = this.getNodes(this.current, "i.blue");
    const pinkNode = this.getNodes(this.current, "i.pink");

    this.animate(blueNode[0], {
      duration: 1.6,
      ease: "elastic.out(1.4, 0.1)",
      x: 0,
      opacity: 1
    });

    this.animate(pinkNode[0], {
      duration: 1.6,
      ease: "elastic.out(1.4, 0.1)",
      x: 0,
      opacity: 1
    });
  }

  handlePrevious() {
    this.previous = document.querySelector(".active");
    if (this.previous) {
      this.previous.classList.toggle("active");
      const blueNode = this.getNodes(this.previous, "i.blue");
      const pinkNode = this.getNodes(this.previous, "i.pink");

      gsap.killTweensOf([blueNode[0], pinkNode[0]]);

      this.animate(blueNode[0], {
        duration: 0.2,
        ease: "power1.out",
        x: 10,
        opacity: 0
      });

      this.animate(pinkNode[0], {
        duration: 0.2,
        ease: "power2.inOut",
        x: -10,
        opacity: 0
      });
    }
  }

  getNodes(container, selector) {
    return gsap.utils.selector(container)(selector);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new NavigationEffect(document.querySelector("nav"));
});
