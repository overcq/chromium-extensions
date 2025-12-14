//=====================================
var Q_s_S_hex = "0123456789ABCDEF";
//=====================================
function Q_n_I_to_url_escape( n
){  var c;
    if( n <= 0x7f )
        c = 0;
    else if( n <= 0x7ff )
        c = 1;
    else if( n <= 0xffff )
        c = 2;
    else if( n <= 0x1fffff )
        c = 3;
    else if( n <= 0x3ffffff )
        c = 4;
    else if( n <= 0x7fffffff )
        c = 5;
    else
        return 0/0;
    var b = new Array();
    if(c)
    {   b[0] = ( ~( ~0 << ( c + 1 )) << ( 7 - c )) | ( n >> ( c * 6 ));
        while(c)
            b.push( 0x80 | (( n >> ( --c * 6 )) & 0x3f ));
    }else
        b[0] = n;
    var s = "";
    for( var i = 0; i < b.length; i++ )
        s += "%"+ Q_s_S_hex.charAt( b[i] >> 4 ) + Q_s_S_hex.charAt( b[i] & 0xf );
    return s;
}
function Q_s_I_trim( s
){  return s.replace( /\s+$/, "" ).replace( /^\s+/, "" );
}
function Q_s_I_normalize( s
){  return s.replace( /\s*\n\s*/g, "\n" ).replace( / {2,}/g, " " );
}
function Q_s_I_encode_query_component( s
){  var re = /[^0-9A-Za-z ]/;
    var s_ = "";
    var p;
    while(( p = s.search(re) ) != -1 )
    {   s_ += s.substring( 0, p ) + Q_n_I_to_url_escape( s.charCodeAt(p) );
        s = s.substring( p + 1 );
    }
    s_ += s;
    return s_.replace( / /g, "+" );
}
//=====================================
var Q_translate_S_url = "http://www.translatica.pl/Shiva/translator/translate";
var Q_translate_S_part_limit = 999;
var Q_translate_S_authorization;
var Q_menu_S_from_to = new Array();
var S_tab = new Array();
//=====================================
function Q_translate_I_authorization(
){  var req = new XMLHttpRequest();
    req.open( "GET"
    , "http://www.translatica.pl/"
    , false
    );
    req.send(null);
    if( req.status == 200 )
    {   var a = req.responseText.match( /\bvar\s+shiva_auth\s*=\s*"([0-9a-f]+)"/ );
        if( a !== null )
        {   //delay some seconds for translation server to account the key.
            Q_translate_S_authorization = a[1];
        }
    }
}
function Q_translate_I_iter_I_search( s
, re_c
){  var p = 0;
    var re_ = new RegExp( re_c +"\\s", "" );
    var s_ = s;
    var p_;
    while(( p_ = s_.search( re_ )) != -1 )
    {   s_ = s_.substring( p_ + 2 );
        p += p_ + 2;
    }
    if( p > 0 )
        return [ p - 2, 2 ];
    re_ = new RegExp( re_c +"$", "" );
    s_ = s.substr( 0, s.length - 1 );
    if(( p_ = s_.search( re_ )) != -1 )
        p += p_ + 1;
    if( p > 0 )
        return [ p - 1, 1 ];
    return [];
}
function Q_translate_I_iter( start
){  if( S_tab[ "src" ].length - start <= Q_translate_S_part_limit )
        return [ S_tab[ "src" ].length - start, 0 ];
    var s = S_tab[ "src" ].substr( start, Q_translate_S_part_limit + 2 );
    var l;
    ( l = Q_translate_I_iter_I_search( s, "\\." )).length
    || ( l = Q_translate_I_iter_I_search( s, ";" )).length
    || ( l = Q_translate_I_iter_I_search( s, "," )).length;
    return l;
}
function Q_translate_I_get(
){  var c = 0;
    if( Q_translate_S_authorization == undefined )
    {   chrome.browserAction.setBadgeText( { "text": c.toString() } );
        Q_translate_I_authorization();
    }
    if( Q_translate_S_authorization == undefined )
    {   alert( "not doing. authorization unavailable." );
        chrome.browserAction.setBadgeText( { "text": "" } );
        S_tab = new Array();
        return;
    }
    S_tab[ "dest" ] = "";
    var query_0 = "tdir="+ S_tab[ "from" ] + S_tab[ "to" ] +"&query=";
    var i = 0;
    var l;
    while(( l = Q_translate_I_iter(i) ).length
        && l[0] > 0
    )
    {   chrome.browserAction.setBadgeText( { "text": (++c).toString() } );
        var query = query_0 + Q_s_I_encode_query_component( S_tab[ "src" ].substr( i, l[0] ));
        var get_url = Q_translate_S_url +"?"+ query;
        var get = get_url.length <= 256;
        var req = new XMLHttpRequest();
        req.open( get ? "GET" : "POST"
        , get ? get_url : Q_translate_S_url
        , false
        );
        req.setRequestHeader( "Authorization", Q_translate_S_authorization );
        if( !get )
            req.setRequestHeader( "Content-Type", "application/x-www-form-urlencoded" );
        req.send( get ? null : query );
        if( req.status == 200 )
            S_tab[ "dest" ] += req.responseText;
        else
        {   S_tab[ "error" ] = req.status +": "+ req.statusText + ".";
            break;
        }
        S_tab[ "dest" ] += S_tab[ "src" ].substr( i + l[0], l[1] ) + "¦";
        i += l[0] + l[1];
    }
    if( !l.length )
        S_tab[ "error" ] = "unable to split text.";
    chrome.browserAction.setBadgeText( { "text": "" } );
    chrome.tabs.create(
      { "url": "text.html"
      }
    );
}
//~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
function I_submenu( parent
, title
, from
, to
){  var node = "_"+ from +"_"+ to;
    chrome.contextMenus.create(
      { "id": node
      , "parentId": parent
      , "title": title
      , "contexts": [ "selection" ]
      }
    )
    Q_menu_S_from_to[node] = [ from, to ];
    chrome.contextMenus.onClicked.addListener(
      function(
        info
      , tab
      ){  if( S_tab[ "from" ] != undefined )
              return;
          S_tab[ "from" ] = Q_menu_S_from_to[ info.menuItemId ][0];
          S_tab[ "to" ] = Q_menu_S_from_to[ info.menuItemId ][1]
          S_tab[ "src" ] = Q_s_I_normalize( Q_s_I_trim( info.selectionText ));
          S_tab[ "tab_id" ] = tab.id;
          window.setTimeout( Q_translate_I_get, 1 );
      }
    );
}
//~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
window.addEventListener( "load"
, function(
  ){  chrome.tabs.onRemoved.addListener(
        function(
          tab_id
        , info
        ){  if( S_tab[ "from" ] == undefined )
                return;
            if( tab_id == S_tab[ "tab_id" ] )
                S_tab = new Array();
        }
      );
      chrome.contextMenus.create(
        { "id": "translate"
        , "title": "translate “%s”"
        , "contexts":  [ "selection" ]
        }
      );
      chrome.contextMenus.create(
        { "id": "to pl"
        , "parentId": "translate"
        , "contexts": [ "selection" ]
        , "title": "to Polish from…"
        }
      );
      I_submenu( "to pl", "English", "en", "pl" );
      I_submenu( "to pl", "Russian", "ru", "pl" );
      I_submenu( "to pl", "German", "de", "pl" );
      chrome.contextMenus.create(
        { "id": "from pl"
        , "parentId": "translate"
        , "contexts": [ "selection" ]
        , "title": "from Polish to…"
        }
      );
      I_submenu( "from pl", "English", "pl", "en" );
      I_submenu( "from pl", "Russian", "pl", "ru" );
      I_submenu( "from pl", "German", "pl", "de" );
  }
, false
);
//=====================================
