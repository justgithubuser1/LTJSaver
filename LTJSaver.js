(function(){

'use strict';


/*
 Настройки
*/

var TORRSERVER = 'http://127.0.0.1:8090';

var SAVE_PATH = 'Movies';



function cleanName(name){

    return name
        .replace(/[\\/:*?"<>|]/g,'')
        .trim();

}



function api(method,data){

    return fetch(
        TORRSERVER + '/api/v2/'+method,
        {
            method:'POST',
            headers:{
                'Content-Type':
                'application/json'
            },
            body:
            JSON.stringify(data)
        }
    )
    .then(function(r){

        return r.json();

    });

}




function addTorrent(magnet){


    return api(
        'add',
        {
            link:magnet
        }
    );


}




function getStream(hash){


    return (
        TORRSERVER+
        '/stream/' +
        hash
    );


}





function createSTRM(torrent){


    var magnet =
        torrent.magnet ||
        torrent.url;



    if(!magnet){

        Lampa.Noty.show(
            'Нет magnet'
        );

        return;

    }



    Lampa.Noty.show(
        'Добавляю в TorrServer...'
    );



    addTorrent(magnet)

    .then(function(result){


        var hash =
            result.hash ||
            result.Hash;



        if(!hash){

            Lampa.Noty.show(
                'TorrServer не вернул hash'
            );

            return;

        }



        var stream =
            getStream(hash);



        var title =
            cleanName(
                torrent.title ||
                torrent.name ||
                'movie'
            );



        var filename =
            title+'.strm';



        download(
            filename,
            stream
        );



        Lampa.Noty.show(
            'STRM создан'
        );



    })

    .catch(function(e){

        console.log(e);

        Lampa.Noty.show(
            'Ошибка TorrServer'
        );


    });



}




function download(name,data){


    var blob =
        new Blob(
            [data],
            {
                type:'text/plain'
            }
        );


    var url =
        URL.createObjectURL(blob);



    var a =
        document.createElement('a');


    a.href=url;

    a.download=name;



    document.body.appendChild(a);

    a.click();



    setTimeout(function(){

        document.body.removeChild(a);

        URL.revokeObjectURL(url);

    },500);


}




function hookTorrent(){


    Lampa.Listener.follow(
        'torrent',
        function(e){


            if(
                e.type !== 'select'
            )
            return;



            var torrent =
                e.data;



            Lampa.Select.show({

                title:
                'TorrServer',


                items:[{

                    title:
                    'Создать STRM',

                    subtitle:
                    'Добавить торрент в TorrServer'

                }],



                onSelect:function(){

                    createSTRM(
                        torrent
                    );

                }


            });


        }
    );

}





function start(){


    hookTorrent();


    Lampa.Noty.show(
        'TorrServer STRM loaded'
    );


}



if(window.appready)
{

    start();

}
else
{

    Lampa.Listener.follow(
        'app',
        function(e){

            if(
                e.type==='ready'
            )
            start();

        }
    );

}



})();