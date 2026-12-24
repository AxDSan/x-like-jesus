<div align="center">

<img src="mary_joseph_emoji.png" width="320" alt="Mary, Joseph and baby Jesus in a manger">

# x-like-jesus

Replaces the reindeer in X's 2026 holiday like animation with the Holy Family, or anything you like.

[**Install**](https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js)

</div>

## Install

1. Install [Violentmonkey](https://violentmonkey.github.io/).
2. Open the [userscript](https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js) and confirm.
3. Hard-reload x.com and like a post.

## Customize

Open **Customize like emoji** from the Violentmonkey menu on x.com, or press `Alt+Shift+E`.

- Pick Holy Family (default), Baby Jesus, your own, or X's original reindeer.
- Use your own image (transparent PNG or WebP works best; animated images become still) or type an emoji.
- Set the size and turn the shake on or off.

Changes apply to your next like and are saved in the browser for x.com.

## How it works

X plays the like button with [Lottie](https://github.com/airbnb/lottie-web), loading
`HolidaysCustomLikeAnimation2026_*.json` from `abs.twimg.com`. The script intercepts that
request (XHR and `fetch`) and serves an embedded copy in which:

- the reindeer layers are replaced by the chosen image, about 1.7x larger by default;
- the image wiggles while on screen;
- X's bursts, bounce and final heart are unchanged.

Nothing is sent anywhere and no external assets are loaded by the script.

## Building

Requires Python 3 and ImageMagick.

```sh
python3 build.py
```

This downloads X's original animation (first run only) and regenerates
`x-like-jesus.user.js` from `template.js`. Edit the script logic in `template.js` and the built-in
images in `PRESETS` in `build.py`; transparent padding is trimmed automatically.
Bump `@version` so installed copies pick up the update.

## Limitations

This is a seasonal hack. If X renames or removes the animation, the script does nothing.

## License

The code is [MIT](LICENSE). The license does not cover X's animation artwork embedded in the
userscript, which belongs to X Corp. This project is not affiliated with X.
