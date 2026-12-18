// GSAPを使った選択演出。リンクの移動を止め、直前の項目を解除してから新しい項目を強調する。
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

  // 青とピンクのアイコンを中心に重ね、弾むように表示する。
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

  // 前の項目で進行中の動きを止めてから、色ごとに逆方向へ退場させる。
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
