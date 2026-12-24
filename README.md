<div align="center">

<img src="baby.png" width="280" alt="Baby Jesus in a manger">

# x-like-jesus

Replaces the reindeer in X's 2026 holiday like animation with baby Jesus in a manger.

[**Install**](https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js)

</div>

## Install

1. Install [Violentmonkey](https://violentmonkey.github.io/).
2. Open the [userscript](https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js) and confirm.
3. Hard-reload x.com and like a post.

## How it works

X plays the like button with [Lottie](https://github.com/airbnb/lottie-web), loading
`HolidaysCustomLikeAnimation2026_*.json` from `abs.twimg.com`. The script intercepts that
request (XHR and `fetch`) and serves an embedded copy in which:

- the reindeer layers are replaced by the manger image, about 1.7x larger;
- the baby wiggles while on screen;
- X's bursts, bounce and final heart are unchanged.

Nothing is sent anywhere and no external assets are loaded by the script.

## Building

Requires Python 3 and ImageMagick.

```sh
python3 build.py
```

This downloads X's original animation (first run only) and regenerates
`x-like-jesus.user.js`. Tweak `SIZE` and `ANGLES` in `build.py` to change the size and shake.
The crop rectangle there is specific to `baby.png`; adjust it if you swap the image.
Bump `@version` so installed copies pick up the update.

## Limitations

This is a seasonal hack. If X renames or removes the animation, the script does nothing.

## License

The code is [MIT](LICENSE). The license does not cover X's animation artwork embedded in the
userscript, which belongs to X Corp. This project is not affiliated with X.
