import { useEffect } from "react"

const useMermaidEffect = () => {
  useEffect(() => {
    if (!document) return
    const elements: HTMLCollectionOf<Element> =
      document.getElementsByClassName("language-mermaid")
    // mermaid is ~250 KB gzipped, so only posts with a diagram download it.
    if (!elements.length) return

    import("mermaid").then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: true,
      })
      for (let i = 0; i < elements.length; i++) {
        mermaid.render(
          "mermaid" + i,
          elements[i].textContent || "",
          (svgCode: string) => {
            elements[i].innerHTML = svgCode
          }
        )
      }
    })
  }, [])

  return
}

export default useMermaidEffect
