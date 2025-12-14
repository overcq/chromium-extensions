window.addEventListener( "load"
, function(
  ){  chrome.runtime.getBackgroundPage(
        function( w
        ){  document.getElementById( "from" ).appendChild( document.createTextNode( w.S_tab[ "from" ] ));
            document.getElementById( "to" ).appendChild( document.createTextNode( w.S_tab[ "to" ] ));
            var d = document.createDocumentFragment();
            var a = w.S_tab[ "src" ].split( "\n" );
            for( var i = 0; i < a.length; i++ )
            {   var e = document.createElement( "p" );
                e.appendChild( document.createTextNode( a[i] ));
                d.appendChild(e);
            }
            document.getElementById( "src" ).appendChild(d);
            if( w.S_tab[ "error" ] == undefined )
            {   d = document.createDocumentFragment();
                a = w.S_tab[ "dest" ].split( "\n" );
                for( var i = 0; i < a.length; i++ )
                {   var e = document.createElement( "p" );
                    e.appendChild( document.createTextNode( a[i] ));
                    d.appendChild(e);
                }
                document.getElementById( "dest" ).appendChild(d);
            }else
            {   var e = document.getElementById( "error" );
                e.appendChild( document.createTextNode( w.S_tab[ "error" ] ));
                e.removeAttribute( "hidden" );
            }
            w.S_tab = new Array();
        }
      );
  }
, false
);
