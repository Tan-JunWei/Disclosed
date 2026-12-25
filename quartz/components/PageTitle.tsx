import { joinSegments, pathToRoot } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"
import { assetVersion } from "../util/resources"
import style from "./styles/pagetitle.scss"

const PageTitle: QuartzComponent = ({ fileData, cfg, ctx, displayClass }: QuartzComponentProps) => {
  const baseDir = pathToRoot(fileData.slug!)
  const logo = (file: string) =>
    `${joinSegments(baseDir, "static", file)}?v=${assetVersion(ctx.buildId)}`
  return (
    <div class={classNames(displayClass, "page-title")}>
      <a href={`${baseDir}/`} aria-label={`${cfg.pageTitle} home`}>
        {/* one file per theme, and the stylesheet shows the one that matches */}
        <img
          class="site-logo for-light"
          src={logo("logo.svg")}
          width="648"
          height="121"
          alt={cfg.pageTitle}
        />
        <img
          class="site-logo for-dark"
          src={logo("logo-dark.svg")}
          width="648"
          height="121"
          alt={cfg.pageTitle}
        />
      </a>
    </div>
  )
}

PageTitle.css = style

export default (() => PageTitle) satisfies QuartzComponentConstructor
