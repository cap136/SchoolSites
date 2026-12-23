/* Story and Game Maker settings. To put the maker on another site: copy the studio/ and live/ folders, pics.js and pics.css,
   then change these lines. api = that site's own Page Edits web app link (blank = saves on this device only). */
window.STUDIO={
 site:"Staff Training",
 title:"Story and Game Maker",
 day:"../day/",      /* the Morning to Night game ("" = no link) */
 home:"../",
 data:"../baseline/", /* the Baseline Data page */
 api:"https://script.google.com/macros/s/AKfycbwV3zygeFlEQ8-wmbO-m1EWiYX3uxbj5nOVFd6Sperlqf635dt68m2AvJhkKLx1ERMK/exec",
 ls:"stt-pe",        /* same browser name as the site's page editor, so the Editor PIN is only typed once per device */
 pre:"_st:",         /* rows in the sheet's Pages tab start with this */
 lessons:true,       /* make ready-to-play games from data/unitNN.js */
 bank:"activities"   /* finished stories and games also show in this bank ("" = don't) */
};
