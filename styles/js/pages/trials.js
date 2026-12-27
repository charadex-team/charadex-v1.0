/* ==================================================================== */
/* Import Charadex
======================================================================= */
import { charadex } from '../charadex.js';


/* ==================================================================== */
/* Load
======================================================================= */
document.addEventListener("DOMContentLoaded", async () => {
  
  let dex = await charadex.initialize.page(
    null,
    charadex.page.trials,
    null,
    async (listData) => {
      // This performs element transformations after the list.js is populated
      console.log("LIST DATA:", listData); 
      if (listData.type == 'profile') {
        // we are viewing the content of the trial chapter

        $('#main-container').css('height','auto');
        $('#anchor-nav').show();

        let chapter = listData.profileArray[0];

        // -------------------------- //
        // get posts
        // ---------------------------//
        if (charadex.tools.checkArray(chapter.posts)) {
          // Filter out unvalidated posts
          chapter.posts = chapter.posts.filter((i => i['validated']));
          
          // @TODO: There's a whole bunch of stuff here for sub-related data that
          // could be useful to put into the main logic. Add this todo!

          // Add charadex template...
          const selector = charadex.page.trials.relatedData['posts'].relatedData['characters'].dexSelector;
          let relatedGallery = document.getElementById(`${selector}-gallery`);
          chapter.posts.forEach((post, ix) => {
            post.relatedcharacter = relatedGallery.outerHTML.replaceAll(`${selector}`,`${selector}-${ix}`);
          });

          // Initialize posts on the page
          let posts = await charadex.initialize.page(
            chapter.posts,
            charadex.page.trials.relatedData['posts'],
          );
          console.log('Initialized trial posts!');
          
          // Initialize the characters for each post, but using
          // each post's unique selector...
          chapter.posts.forEach((post,ix) => {
            // get characters of posts
            if (charadex.tools.checkArray(post.characters)) {
              // we have to customize the selector for each post...!
              let config = charadex.page.trials.relatedData['posts'].relatedData['characters']
              charadex.page.trials.relatedData['posts'].relatedData['characters'].dexSelector = `${selector}-${ix}`
              let characters = charadex.initialize.page(
                post.characters,
                config,
              );
              console.log('Post character added...');
            }
            // also, let's make sure the post has media replaced.
            if (post.media) {
              let media = post.media.split(/\r?\n/)
              media.forEach((url,ix) => {
                let mediaId = getVideoId(url);
                if (mediaId.service == 'youtube') {
                  html = `<div style="position: relative; height: 100px; border-radius: 10px; overflow: hidden;">
                              <iframe width="200" height="300"
                                  src="https://www.youtube.com/embed/${mediaId.id}?controls=0" frameborder="0" style="position: absolute; top: -100px;"></iframe>
                              </div>`;
                } else {
                  let extension = url.split('.').pop();
                  html = `<audio controls>
                            <source src="${url}" type="audio/${extension}">
                            ${url}
                          </audio>`;
                }
                if (post.content.includes("🎵🎵🎵")) {
                  post.content.replace("🎵🎵🎵", html);
                }
              });
            }
          });

          // Adjustments to posts
          let postElements = document.querySelectorAll('.post');
          postElements.forEach((element, ix) => {
            // set permalink anchors on the timestamps
            element.id =  `post-${ix}`;
            let timestampElement = element.querySelector('.timestamp');
            timestampElement.href = `#post-${ix}`;
          });
          console.log('Formatted posts!');
        }
      }
    });

    charadex.tools.loadPage('.softload', 100);
});
