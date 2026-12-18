import gulp from "gulp";
import babel from "gulp-babel";
import cleanCSS from "gulp-clean-css";
import rename from "gulp-rename";
import { deleteAsync } from "del";
import uglify from "gulp-uglify";
import browserify from "browserify";
import tap from "gulp-tap";
import buffer from "gulp-buffer";

gulp.task("clean:dist", () => deleteAsync("app/static/dist/"));

// transpile JS into ES5 for backwards compatibility
gulp.task("transpile:scripts", () =>
  gulp
    .src("app/static/assets/js/*.js")
    .pipe(babel())
    .pipe(
      rename({
        suffix: ".min"
      })
    )
    .pipe(gulp.dest("app/static/dist/js"))
);

// allows browsers to understand 'require' statements.
gulp.task("browserify:scripts", () =>
  gulp
    .src("app/static/dist/js/*.min.js", {
      read: false
    })

    .pipe(
      tap(function(file) {
        file.contents = browserify(file.path).bundle();
      })
    )

    .pipe(buffer())
    .pipe(gulp.dest("app/static/dist/js"))
);

// minify JS files
gulp.task("minify:scripts", () =>
  gulp
    .src("app/static/dist/js/*.min.js")
    .pipe(uglify())
    .pipe(gulp.dest("app/static/dist/js"))
);

// minify CSS files
gulp.task("minify:styles", () =>
  gulp
    .src("app/static/assets/css/*.css")
    .pipe(cleanCSS())
    .pipe(
      rename({
        suffix: ".min"
      })
    )
    .pipe(gulp.dest("app/static/dist/css/"))
);

gulp.task(
  "compile",
  gulp.series(
    "clean:dist",
    "transpile:scripts",
    "browserify:scripts",
    gulp.parallel("minify:styles", "minify:scripts")
  )
);

gulp.task("default", gulp.series("compile"));
